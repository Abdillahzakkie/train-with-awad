import { errorResponse } from "@/app/api/admin/_guard";
import { startSession, verifyPassword } from "@/server/auth";
import { connectToDatabase } from "@/server/db/connect";
import { AdminUser } from "@/server/models/AdminUser";
import { rateLimit } from "@/server/rateLimit";

// Compared when no account matches, so a reply takes as long either way and does
// not give away which emails have an account. The hash of a discarded random value.
const NO_ACCOUNT = "$2b$12$.cHxSZ1EhL9SrCC2t3.1uOsFjjuC9bGKXft5Dn2b54fONq1AsBsvK";

export async function POST(req: Request) {
	try {
		await rateLimit(req, "login", 20, 15);
		const body = await req.json().catch(() => null);
		const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
		const password = typeof body?.password === "string" ? body.password : "";

		await connectToDatabase();
		const user = await AdminUser.findOne({ email, status: "active" });
		const right = await verifyPassword(password, user?.passwordHash ?? NO_ACCOUNT);
		if (!user || !right) {
			// Never say which of the two was wrong.
			return Response.json({ error: "Wrong email or password." }, { status: 401 });
		}
		await startSession(user);
		return Response.json({ ok: true });
	} catch (e) {
		return errorResponse(e);
	}
}
