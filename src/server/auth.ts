import "server-only";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { connectToDatabase } from "./db/connect";
import { type ISessionPayload, SESSION_COOKIE, signSession, verifySession } from "./jwt";
import { AdminUser } from "./models/AdminUser";

const ROUNDS = 12;

export function hashPassword(plain: string): Promise<string> {
	return bcrypt.hash(plain, ROUNDS);
}

export function verifyPassword(plain: string, hash: string): Promise<boolean> {
	return bcrypt.compare(plain, hash);
}

// Sets the session cookie. Call from a route handler.
export async function startSession(user: { _id: unknown; email: string; sessionVersion?: number }): Promise<void> {
	const token = await signSession({
		sub: String(user._id),
		email: user.email,
		version: user.sessionVersion ?? 0,
	});
	const jar = await cookies();
	jar.set(SESSION_COOKIE, token, {
		httpOnly: true,
		sameSite: "lax",
		secure: process.env.NODE_ENV === "production",
		path: "/",
		maxAge: 60 * 60 * 24 * 7,
	});
}

export async function endSession(): Promise<void> {
	const jar = await cookies();
	jar.delete(SESSION_COOKIE);
}

// The session, if its account still exists, may sign in, and has not had its
// password changed or reset since.
export async function getSession(): Promise<ISessionPayload | null> {
	const jar = await cookies();
	const session = await verifySession(jar.get(SESSION_COOKIE)?.value);
	if (!session) return null;
	await connectToDatabase();
	const user = await AdminUser.findById(session.sub).select("status sessionVersion").lean();
	if (!user || user.status === "disabled" || (user.sessionVersion ?? 0) !== session.version) return null;
	return session;
}

// Throws a 401 Response when no valid admin session is present.
export async function requireAdmin(): Promise<ISessionPayload> {
	const session = await getSession();
	if (!session) throw new Response("Unauthorized", { status: 401 });
	return session;
}
