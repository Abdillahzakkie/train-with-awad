import mongoose from "mongoose";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

// Point the server at a throwaway per-run database on the shared Docker Mongo
// BEFORE any server module loads config and reads MONGODB_URI.
const DB_NAME = `train-with-awad-itest-${process.pid}-${Date.now()}`;
process.env.MONGODB_URI = `mongodb://127.0.0.1:27018/${DB_NAME}`;

const email = await import("@/server/services/email");
const { createLead } = await import("@/server/services/leads");
const { Lead } = await import("@/server/models/Lead");
const { connectToDatabase } = await import("@/server/db/connect");

async function dropAndDisconnect(): Promise<void> {
	if (mongoose.connection.readyState === 1 && mongoose.connection.name?.includes("itest")) {
		await mongoose.connection.dropDatabase();
	}
	await mongoose.disconnect();
}

// Survive an interrupted run: a SIGINT/SIGTERM still drops the throwaway DB.
for (const signal of ["SIGINT", "SIGTERM"] as const) {
	process.once(signal, () => {
		void dropAndDisconnect().finally(() => process.exit(1));
	});
}

beforeAll(async () => {
	await connectToDatabase();
	// Fail loudly rather than ever write to the app or dev database.
	expect(mongoose.connection.name).toContain("itest");
});

afterAll(dropAndDisconnect);

describe("createLead (integration)", () => {
	it("keeps the pricing region beside the answers, not among them", async () => {
		const answers = {
			name: "Zed",
			email: "zed@example.com",
			goal: "Other",
			package: "3 months, €349",
			region: "Europe",
		};
		const stored = await Lead.findById((await createLead(answers))._id).lean();
		expect(stored?.region).toBe("Europe");
		expect(stored?.answers).not.toHaveProperty("region");
	});

	it("stores every answer and lifts the summary fields to the top level", async () => {
		const answers = {
			name: "Awad Tester",
			email: "awad.tester@example.com",
			whatsapp: "+447700900123",
			goal: "Other",
			package: "3 months, £297",
			heart: "Yes",
			healthConsent: true,
		};

		const before = await Lead.countDocuments();
		const lead = await createLead(answers);

		expect(await Lead.countDocuments()).toBe(before + 1);
		expect(lead.createdAt).toBeInstanceOf(Date);

		const stored = await Lead.findById(lead._id).lean();
		expect(stored).toMatchObject({
			name: answers.name,
			email: answers.email,
			phone: answers.whatsapp,
			goal: answers.goal,
			package: answers.package,
			status: "New",
			answers,
		});
	});

	it("keeps health answers out of the notification and out of the logs", async () => {
		const logged: unknown[] = [];
		const info = vi.spyOn(console, "info").mockImplementation((...args) => void logged.push(args));
		const send = vi.spyOn(email, "notifyCoach");
		await createLead({
			name: "Private",
			email: "private@example.com",
			goal: "Other",
			package: "Not sure yet",
			healthDetails: "SECRET-CONDITION",
		});
		expect(send).toHaveBeenCalledOnce();
		expect(JSON.stringify([send.mock.calls, logged])).not.toContain("SECRET-CONDITION");
		info.mockRestore();
	});
});
