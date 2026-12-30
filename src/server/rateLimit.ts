import "server-only";
import { createHmac } from "node:crypto";
import { connectToDatabase } from "./db/connect";
import { Attempt } from "./models/Attempt";

/**
 * Counts this request and refuses it with a 429 Response once its address has
 * made more than `max` in `minutes`. Kept in the database because each server
 * instance has its own memory. Only a keyed hash of the address is stored.
 *
 * shortcut: counts by address alone, so many addresses can still guess slowly;
 * add a count per account if sign-in logs ever show that.
 */
export async function rateLimit(req: Request, action: string, max: number, minutes: number): Promise<void> {
	// Set by the host and not by the visitor. Absent in local development.
	const address = req.headers.get("x-real-ip");
	if (!address) return;

	const length = minutes * 60_000;
	const window = Math.floor(Date.now() / length);
	const who = createHmac("sha256", process.env.JWT_SECRET ?? "")
		.update(address)
		.digest("base64url");
	const _id = `${action}:${who}:${window}`;
	const count = () =>
		Attempt.findOneAndUpdate(
			{ _id },
			{ $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((window + 1) * length) } },
			{ upsert: true, returnDocument: "after" },
		).lean();

	await connectToDatabase();
	// Two first requests at once can both try to insert; the loser counts again.
	const attempt = await count().catch((e) => (e.code === 11000 ? count() : Promise.reject(e)));
	if ((attempt?.count ?? 0) > max) {
		throw Response.json({ error: "Too many tries. Wait a few minutes, then try again." }, { status: 429 });
	}
}
