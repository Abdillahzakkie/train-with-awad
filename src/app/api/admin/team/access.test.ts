import mongoose from "mongoose";
import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest";

const DB_NAME = `train-with-awad-itest-access-${process.pid}-${Date.now()}`;
process.env.MONGODB_URI = `mongodb://127.0.0.1:27018/${DB_NAME}`;
process.env.JWT_SECRET ||= "test-secret-for-sessions-only-0123456789";

vi.mock("server-only", () => ({}));
// One browser at a time: the test swaps this jar to act as another device.
let jar = new Map<string, string>();
vi.mock("next/headers", () => ({
	cookies: async () => ({
		get: (name: string) => (jar.has(name) ? { value: jar.get(name) } : undefined),
		set: (name: string, value: string) => void jar.set(name, value),
		delete: (name: string) => void jar.delete(name),
	}),
}));

const { AdminUser } = await import("@/server/models/AdminUser");
const { Group } = await import("@/server/models/Group");
const { Passkey } = await import("@/server/models/Passkey");
const { Policy } = await import("@/server/models/Policy");
const { connectToDatabase } = await import("@/server/db/connect");
const { getSession, hashPassword } = await import("@/server/auth");
const { POST: login } = await import("@/app/api/auth/login/route");
const { POST: changePassword } = await import("@/app/api/admin/password/route");
const member = await import("./[id]/route");

const OLD = "old-password-1";
const NEW = "new-password-2";
const request = (body: unknown) => new Request("http://localhost/", { method: "POST", body: JSON.stringify(body) });
const on = (id: string) => ({ params: Promise.resolve({ id }) });
async function signIn(email: string, password: string) {
	jar = new Map();
	const status = (await login(request({ email, password }))).status;
	return { status, jar };
}
let owner: string;
let editor: string;

beforeAll(async () => {
	await connectToDatabase();
	expect(mongoose.connection.name).toContain("itest");
});
afterAll(async () => {
	await mongoose.connection.dropDatabase();
	await mongoose.disconnect();
});
beforeEach(async () => {
	await mongoose.connection.dropDatabase();
	const passwordHash = await hashPassword(OLD);
	const [a, b, c] = await AdminUser.create([
		{ email: "owner@test.local", name: "Owner", passwordHash },
		{ email: "editor@test.local", name: "Editor", passwordHash },
		{ email: "owner2@test.local", name: "Second owner", passwordHash },
	]);
	owner = String(a?._id);
	editor = String(b?._id);
	const policies = await Policy.create([
		{ name: "Owner", managedBy: "system", document: { team: "full" } },
		{ name: "Editor", managedBy: "system", document: { content: "full" } },
	]);
	await Group.create([
		{ name: "Owner", managedBy: "system", policies: [policies[0]?._id], members: [a?._id, c?._id] },
		{ name: "Editor", managedBy: "system", policies: [policies[1]?._id], members: [b?._id] },
	]);
});

it("changes your own password whatever your role, and ends your other sessions", async () => {
	const phone = (await signIn("editor@test.local", OLD)).jar;
	await signIn("editor@test.local", OLD);

	expect((await changePassword(request({ current: "wrong", next: NEW }))).status).toBe(400);
	expect((await changePassword(request({ current: OLD, next: "short" }))).status).toBe(400);
	expect((await changePassword(request({ current: OLD, next: NEW }))).status).toBe(200);
	expect(await getSession()).not.toBeNull();

	jar = phone;
	expect(await getSession()).toBeNull();
	expect((await signIn("editor@test.local", OLD)).status).toBe(401);
	expect((await signIn("editor@test.local", NEW)).status).toBe(200);
});

it("refuses a password change with no session", async () => {
	jar = new Map();
	expect((await changePassword(request({ current: OLD, next: NEW }))).status).toBe(401);
});

it("lets an owner reset a blocked person, ending their sessions and passkeys", async () => {
	const theirs = (await signIn("editor@test.local", OLD)).jar;
	await Passkey.create({ userId: editor, credentialId: "c", publicKey: "k" });
	await AdminUser.updateOne({ _id: editor }, { $set: { status: "disabled" } });

	await signIn("owner@test.local", OLD);
	expect((await member.POST(request({ password: "short" }), on(editor))).status).toBe(400);
	expect((await member.POST(request({ password: NEW }), on(editor))).status).toBe(200);

	expect(await Passkey.countDocuments()).toBe(0);
	jar = theirs;
	expect(await getSession()).toBeNull();
	expect((await signIn("editor@test.local", OLD)).status).toBe(401);
	expect((await signIn("editor@test.local", NEW)).status).toBe(200);
});

it("does not let an editor reset anyone", async () => {
	await signIn("editor@test.local", OLD);
	expect((await member.POST(request({ password: NEW }), on(owner))).status).toBe(403);
	expect((await signIn("owner@test.local", OLD)).status).toBe(200);
});

it("refuses to remove, block, demote or reset yourself, even with another owner", async () => {
	await signIn("owner@test.local", OLD);
	const tries = [
		member.DELETE(request({}), on(owner)),
		member.PATCH(request({ status: "disabled" }), on(owner)),
		member.PATCH(request({ role: "Viewer" }), on(owner)),
		member.POST(request({ password: NEW }), on(owner)),
	];
	expect((await Promise.all(tries)).map((res) => res.status)).toEqual([409, 409, 409, 409]);
	expect((await signIn("owner@test.local", OLD)).status).toBe(200);
	expect((await member.DELETE(request({}), on(editor))).status).toBe(200);
});
