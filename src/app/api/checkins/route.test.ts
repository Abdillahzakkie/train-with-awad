import mongoose from "mongoose";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { CHECKIN_STEPS } from "@/content/checkin";

vi.mock("server-only", () => ({}));

const DB_NAME = `train-with-awad-itest-checkin-${process.pid}-${Date.now()}`;
process.env.MONGODB_URI = `mongodb://127.0.0.1:27018/${DB_NAME}`;

const email = await import("@/server/services/email");
const { POST } = await import("@/app/api/checkins/route");
const { Checkin } = await import("@/server/models/Checkin");
const { connectToDatabase } = await import("@/server/db/connect");

const VALID: Record<string, string> = {
	...Object.fromEntries(
		CHECKIN_STEPS.flatMap((step) => step.questions)
			.filter((question) => !question.optional)
			.map((question) => [question.name, question.options?.[0] ?? "An answer"]),
	),
	name: "Private Pat",
	email: "pat@example.com",
	weight: "82,5",
	pain: "SECRET-INJURY",
};
const send = (body: unknown) =>
	POST(new Request("http://localhost:3000/api/checkins", { method: "POST", body: JSON.stringify(body) }));

beforeAll(async () => {
	await connectToDatabase();
	expect(mongoose.connection.name).toContain("itest");
});
afterAll(async () => {
	await mongoose.connection.dropDatabase();
	await mongoose.disconnect();
});

it("stores the answers as New, and keeps them out of the email and the logs", async () => {
	const logged: unknown[] = [];
	vi.spyOn(console, "info").mockImplementation((...args) => void logged.push(args));
	const mail = vi.spyOn(email, "sendEmail");
	const notify = vi.spyOn(email, "notifyCheckin");

	expect((await send(VALID)).status).toBe(200);

	expect(await Checkin.findOne({ email: "pat@example.com" }).lean()).toMatchObject({
		name: "Private Pat",
		status: "New",
		answers: { weight: "82.5", pain: "SECRET-INJURY" },
	});
	expect(notify).toHaveBeenCalledWith("Private Pat");
	expect(JSON.stringify([logged, mail.mock.calls])).not.toContain("SECRET-INJURY");
});

it.each([
	["a missing answer", { win: "" }],
	["a weight that is not a number", { weight: "heavy" }],
	["a weight out of range", { weight: "825" }],
	["a waist out of range", { waist: "2" }],
	["an option that is not offered", { energy: "9" }],
])("refuses %s and stores nothing", async (_label, patch) => {
	const before = await Checkin.countDocuments();
	expect((await send({ ...VALID, ...patch })).status).toBe(400);
	expect(await Checkin.countDocuments()).toBe(before);
});

it("accepts optional measurements left empty", async () => {
	expect((await send({ ...VALID, waist: "", steps: "" })).status).toBe(200);
});
