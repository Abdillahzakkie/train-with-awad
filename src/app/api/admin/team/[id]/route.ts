import { passwordProblem } from "@/constants/password";
import { hashPassword } from "@/server/auth";
import { connectToDatabase } from "@/server/db/connect";
import { publicUser } from "@/server/iam";
import { AdminUser } from "@/server/models/AdminUser";
import { Group } from "@/server/models/Group";
import { Passkey } from "@/server/models/Passkey";
import { errorResponse, guard } from "../../_guard";
import { assertNotLastOwner, assertNotSelf, isRole, loadSystemGroups, roleOf, setUserRole } from "../_team";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Params) {
	try {
		const { session } = await guard("team", "full");
		const { id } = await ctx.params;
		assertNotSelf(id, session.sub);
		const body = await req.json().catch(() => null);
		const role = body?.role;
		const status = body?.status;

		if (role !== undefined && !isRole(role)) {
			return Response.json({ error: "Role must be Owner, Editor, or Viewer." }, { status: 400 });
		}
		if (status !== undefined && status !== "active" && status !== "disabled") {
			return Response.json({ error: "Status must be active or disabled." }, { status: 400 });
		}
		if (role === undefined && status === undefined) {
			return Response.json({ error: "Nothing to change." }, { status: 400 });
		}

		await connectToDatabase();
		const target = await AdminUser.findById(id).select("_id").lean();
		if (!target) return Response.json({ error: "Not found." }, { status: 404 });

		// Never let a demotion or a disable remove the last active owner.
		const demoting = role !== undefined && role !== "Owner";
		const disabling = status === "disabled";
		if (demoting || disabling) await assertNotLastOwner(id);

		if (role !== undefined) await setUserRole(id, role);
		if (status !== undefined) await AdminUser.updateOne({ _id: id }, { $set: { status } });

		const [updated, groups] = await Promise.all([AdminUser.findById(id).lean(), loadSystemGroups()]);
		if (!updated) return Response.json({ error: "Not found." }, { status: 404 });
		return Response.json({ item: { ...publicUser(updated), role: roleOf(id, groups) } });
	} catch (e) {
		return errorResponse(e);
	}
}

// Lets a locked-out person back in with a temporary password. Their passkeys and
// sessions end too, in case someone else has the device.
export async function POST(req: Request, ctx: Params) {
	try {
		const { session } = await guard("team", "full");
		const { id } = await ctx.params;
		assertNotSelf(id, session.sub);
		const body = await req.json().catch(() => null);
		const password = typeof body?.password === "string" ? body.password : "";
		const problem = passwordProblem(password);
		if (problem) return Response.json({ error: problem }, { status: 400 });

		await connectToDatabase();
		const user = await AdminUser.findByIdAndUpdate(id, {
			$set: { passwordHash: await hashPassword(password), status: "active" },
			$inc: { sessionVersion: 1 },
		}).lean();
		if (!user) return Response.json({ error: "Not found." }, { status: 404 });
		await Passkey.deleteMany({ userId: id });
		return Response.json({ ok: true });
	} catch (e) {
		return errorResponse(e);
	}
}

export async function DELETE(_req: Request, ctx: Params) {
	try {
		const { session } = await guard("team", "full");
		const { id } = await ctx.params;
		assertNotSelf(id, session.sub);
		await connectToDatabase();
		const target = await AdminUser.findById(id).select("_id").lean();
		if (!target) return Response.json({ error: "Not found." }, { status: 404 });

		// Never delete the last active owner.
		await assertNotLastOwner(id);

		await Group.updateMany({ members: id }, { $pull: { members: id } });
		await AdminUser.deleteOne({ _id: id });
		return Response.json({ ok: true });
	} catch (e) {
		return errorResponse(e);
	}
}
