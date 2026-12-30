import { z } from "zod";
import { APPLICATION_STEPS, type IQuestion } from "@/content/application";

const REQUIRED = "Answer this question.";
const TICK = "Tick this box to continue.";

const text = (max: number) => z.string({ message: REQUIRED }).trim().max(max, `Keep this under ${max} characters.`);

function answerSchema(question: IQuestion): z.ZodType {
	switch (question.type) {
		case "consent":
			return z.literal(true, { message: TICK });
		case "multi":
			return z.array(z.enum(question.options as [string, ...string[]])).optional();
		case "choice":
			// Packages and the start date are admin copy, so any short answer passes.
			return question.options
				? z.enum(question.options as [string, ...string[]], { message: REQUIRED })
				: text(200).min(1, REQUIRED);
		case "email":
			return text(200).pipe(z.email("Enter a valid email address."));
		case "number":
			// The terms allow 16 and 17 with a parent's agreement, and no younger.
			return text(3)
				.min(1, REQUIRED)
				.regex(/^\d+$/, "Enter your age as a number.")
				.refine((age) => Number(age) >= 16, "You must be 16 or over to apply.");
		case "decimal": {
			const { min = 0, max = Number.POSITIVE_INFINITY } = question;
			// Some phones only offer a comma for the decimal point.
			const amount = text(10)
				.transform((value) => value.replace(",", "."))
				.refine((value) => value !== "" || question.optional, REQUIRED)
				.refine(
					(value) =>
						value === "" || (/^\d+(\.\d+)?$/.test(value) && Number(value) >= min && Number(value) <= max),
					`Enter a number between ${min} and ${max}.`,
				);
			return question.optional ? amount.optional() : amount;
		}
		default: {
			const base = text(question.type === "textarea" ? 3000 : 200);
			return question.optional ? base.optional() : base.min(1, REQUIRED);
		}
	}
}

/** The schema for one step's questions; the form checks a step before moving on. */
export function answersSchema(questions: IQuestion[]) {
	return z.object(Object.fromEntries(questions.map((question) => [question.name, answerSchema(question)])));
}

export type TApplication = Record<string, unknown> & {
	name: string;
	email: string;
	whatsapp?: string;
	goal: string;
	package: string;
	region?: string;
};

// The whole application, as POST /api/leads receives it.
export const applicationSchema = answersSchema(APPLICATION_STEPS.flatMap((step) => step.questions)).extend({
	// Which pricing region the applicant saw; not a question.
	region: text(100).optional(),
}) as unknown as z.ZodType<TApplication>;
