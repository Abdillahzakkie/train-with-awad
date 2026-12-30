import { passwordProblem } from "@/constants/password";
import { hashPassword, requireAdmin, startSession, verifyPassword } from "@/server/auth";
import { connectToDatabase } from "@/server/db/connect";
import { AdminUser } from "@/server/models/AdminUser";
import { rateLimit } from "@/server/rateLimit";
import { errorResponse } from "../_guard";

// Changes the signed-in person's own password, whatever their role. Every other
// session of theirs ends; this one carries on.
export async function POST(req: Request) {
	try {
		const session = await requireAdmin();
		await rateLimit(req, "password", 20, 15);
		const body = await req.json().catch(() => null);
		const current = typeof body?.current === "string" ? body.current : "";
		const next = typeof body?.next === "string" ? body.next : "";
		const problem = passwordProblem(next);
		if (problem) return Response.json({ error: problem }, { status: 400 });

		await connectToDatabase();
		const user = await AdminUser.findById(session.sub);
		if (!user || !(await verifyPassword(current, user.passwordHash))) {
			return Response.json({ error: "Your current password isn't right. Try again." }, { status: 400 });
		}
		user.passwordHash = await hashPassword(next);
		user.sessionVersion += 1;
		await user.save();
		await startSession(user);
		return Response.json({ ok: true });
	} catch (e) {
		return errorResponse(e);
	}
}
