import { jwtVerify, SignJWT } from "jose";

// Edge-safe (jose, no native deps) so the middleware can verify sessions.
export const SESSION_COOKIE = "tw_session";

function secret(): Uint8Array {
	const s = process.env.JWT_SECRET;
	if (!s) throw new Error("JWT_SECRET is not set.");
	return new TextEncoder().encode(s);
}

export interface ISessionPayload {
	sub: string;
	email: string;
	// The account's sessionVersion at sign-in.
	version: number;
}

export async function signSession(payload: ISessionPayload): Promise<string> {
	return new SignJWT({ email: payload.email, version: payload.version })
		.setProtectedHeader({ alg: "HS256" })
		.setSubject(payload.sub)
		.setIssuedAt()
		.setExpirationTime("7d")
		.sign(secret());
}

export async function verifySession(token: string | undefined): Promise<ISessionPayload | null> {
	if (!token) return null;
	try {
		const { payload } = await jwtVerify(token, secret());
		return { sub: String(payload.sub), email: String(payload.email), version: Number(payload.version ?? 0) };
	} catch {
		return null;
	}
}
