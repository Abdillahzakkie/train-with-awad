import "server-only";
import type { Model } from "mongoose";
import { connectToDatabase } from "@/server/db/connect";
import { clean } from "./_crud";
import { errorResponse, guard } from "./_guard";

// Routes for what people send in: applications and check-ins. Both hold health
// answers, so the one "leads" permission covers both.

type Params = { params: Promise<{ id: string }> };

// biome-ignore lint/suspicious/noExplicitAny: the handlers use only the status and dates both models share.
type TInboxModel = Model<any>;

const notFound = () => Response.json({ error: "Not found." }, { status: 404 });

/** GET: everything received, newest first. The answers stay out: a year of them is
 * too big for one reply, and health details should load only when read. */
export function inboxListRoute(Item: TInboxModel) {
	return async function GET() {
		try {
			await guard("leads", "read");
			await connectToDatabase();
			const docs = await Item.find().select("-answers").sort({ createdAt: -1 }).lean();
			return Response.json({ items: docs.map((d) => ({ ...clean(d), createdAt: d.createdAt })) });
		} catch (e) {
			return errorResponse(e);
		}
	};
}

/** GET one, PATCH its status, DELETE it. */
export function inboxItemRoutes(Item: TInboxModel) {
	return {
		async GET(_req: Request, ctx: Params) {
			try {
				await guard("leads", "read");
				await connectToDatabase();
				const doc = await Item.findById((await ctx.params).id).lean();
				return doc ? Response.json({ item: { ...clean(doc), createdAt: doc.createdAt } }) : notFound();
			} catch (e) {
				return errorResponse(e);
			}
		},

		async PATCH(req: Request, ctx: Params) {
			try {
				await guard("leads", "full");
				const status = (await req.json().catch(() => null))?.status;
				if (status !== "New" && status !== "Handled") {
					return Response.json({ error: "status must be New or Handled." }, { status: 400 });
				}
				await connectToDatabase();
				const doc = await Item.findByIdAndUpdate(
					(await ctx.params).id,
					{ $set: { status, handledAt: status === "Handled" ? new Date() : null } },
					{ returnDocument: "after", runValidators: true },
				).lean();
				return doc ? Response.json({ item: clean(doc) }) : notFound();
			} catch (e) {
				return errorResponse(e);
			}
		},

		async DELETE(_req: Request, ctx: Params) {
			try {
				await guard("leads", "full");
				await connectToDatabase();
				const doc = await Item.findByIdAndDelete((await ctx.params).id).lean();
				return doc ? Response.json({ ok: true }) : notFound();
			} catch (e) {
				return errorResponse(e);
			}
		},
	};
}
