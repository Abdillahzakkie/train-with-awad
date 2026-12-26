import { APPLICATION_STEPS } from "@/content/application";

// A complete application for tests: the first option of every choice, and text
// everywhere else.
export const VALID_APPLICATION: Record<string, unknown> = Object.fromEntries(
	APPLICATION_STEPS.flatMap((step) => step.questions).map((question) => {
		if (question.type === "consent") return [question.name, true];
		if (question.type === "multi") return [question.name, ["Halal"]];
		if (question.type === "number") return [question.name, "28"];
		if (question.type === "email") return [question.name, "sam@example.com"];
		return [question.name, question.options?.[0] ?? "An answer"];
	}),
);
