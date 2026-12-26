import { describe, expect, it } from "vitest";
import { APPLICATION_STEPS } from "@/content/application";
import { applicationSchema } from "@/server/validators/lead";
import { VALID_APPLICATION } from "@/server/validators/lead.fixture";

const accepts = (patch: Record<string, unknown>) =>
	applicationSchema.safeParse({ ...VALID_APPLICATION, ...patch }).success;

describe("applicationSchema", () => {
	it("accepts a complete application, with or without the optional answers", () => {
		expect(accepts({})).toBe(true);
		expect(accepts({ whatsapp: undefined, diet: undefined, healthDetails: "", extra: undefined })).toBe(true);
	});

	it.each(
		APPLICATION_STEPS.flatMap((step) => step.questions)
			.filter((question) => !question.optional)
			.map((question) => question.name),
	)("requires %s", (name) => {
		expect(accepts({ [name]: undefined })).toBe(false);
	});

	it.each([
		["an unticked health consent", { healthConsent: false }],
		["an unticked contact consent", { contactConsent: false }],
		["blank text", { name: "   " }],
		["an invalid email", { email: "not-an-email" }],
		["an age under 16", { age: "15" }],
		["an age that is not a number", { age: "abc" }],
		["a choice outside the list", { heart: "Maybe" }],
		["an over-long answer", { why: "x".repeat(3001) }],
	])("rejects %s", (_label, patch) => {
		expect(accepts(patch)).toBe(false);
	});

	it("drops fields the form does not have", () => {
		expect(applicationSchema.parse({ ...VALID_APPLICATION, status: "Handled" })).not.toHaveProperty("status");
	});
});
