// The coaching application, one definition for the form, the server validation,
// and the admin's read view.

export interface IQuestion {
	name: string;
	// Consent labels carry RichText links.
	label: string;
	// Shown under the label.
	hint?: string;
	// "number" is an age; "decimal" is a measurement between min and max.
	type: "text" | "number" | "decimal" | "email" | "tel" | "textarea" | "choice" | "multi" | "consent";
	// A choice without options takes them from the admin (packages, start date).
	options?: string[];
	optional?: boolean;
	min?: number;
	max?: number;
}

export interface IApplicationStep {
	title: string;
	questions: IQuestion[];
	note?: string;
}

const YES_NO = ["Yes", "No"];

export const APPLICATION_STEPS: IApplicationStep[] = [
	{
		title: "About you",
		questions: [
			{ name: "name", label: "Full name", type: "text" },
			{ name: "age", label: "Age", type: "number" },
			{ name: "email", label: "Email", type: "email" },
			{ name: "social", label: "Instagram or TikTok handle", type: "text" },
			{ name: "whatsapp", label: "WhatsApp", type: "tel", optional: true },
			{ name: "location", label: "City and country", type: "text" },
		],
	},
	{
		title: "Your goal",
		questions: [
			{
				name: "goal",
				label: "What’s your main goal?",
				type: "choice",
				options: [
					"Build muscle / size",
					"Lose fat / the belly",
					"Get fit and in shape",
					"Get back into training",
					"Other",
				],
			},
			{ name: "why", label: "Why is this important to you right now?", type: "textarea" },
			{ name: "blockers", label: "What has stopped you getting there before?", type: "textarea" },
			{
				name: "result",
				label: "By the end of your package, what result would make you proud?",
				type: "textarea",
			},
		],
	},
	{
		title: "Training",
		questions: [
			{
				name: "experience",
				label: "How long have you been training?",
				type: "choice",
				options: ["Never / under 3 months", "3–12 months", "1–3 years", "3+ years"],
			},
			{
				name: "days",
				label: "How many days a week can you train?",
				type: "choice",
				options: ["2", "3", "4", "5+"],
			},
			{
				name: "place",
				label: "Where will you train?",
				type: "choice",
				options: ["Commercial gym", "Home gym", "Both"],
			},
			{
				name: "injuries",
				label: "Any injuries or pain I should know about? (write “None” if none)",
				type: "textarea",
			},
		],
	},
	{
		title: "Lifestyle and food",
		questions: [
			{ name: "job", label: "What’s your job and typical working hours?", type: "text" },
			{
				name: "sleep",
				label: "How many hours do you usually sleep?",
				type: "choice",
				options: ["Under 5", "5–6", "6–7", "7–8", "8+"],
			},
			{
				name: "diet",
				label: "Any dietary needs?",
				type: "multi",
				options: ["Halal", "Vegetarian", "Allergies or intolerances", "Other"],
				optional: true,
			},
			{ name: "food", label: "Describe what you eat on a normal day", type: "textarea" },
		],
	},
	{
		title: "Health check",
		questions: [
			{
				name: "heart",
				label: "1. Has a doctor ever said you have a heart condition or high blood pressure?",
				type: "choice",
				options: YES_NO,
			},
			{
				name: "chestPain",
				label: "2. Do you get chest pain at rest, during daily activities or when you exercise?",
				type: "choice",
				options: YES_NO,
			},
			{
				name: "dizziness",
				label: "3. Do you lose your balance from dizziness, or have you lost consciousness in the last 12 months?",
				type: "choice",
				options: YES_NO,
			},
			{
				name: "longTermCondition",
				label: "4. Have you been diagnosed with any other long-term medical condition?",
				type: "choice",
				options: YES_NO,
			},
			{
				name: "medication",
				label: "5. Do you take any prescribed medication for a long-term condition?",
				type: "choice",
				options: YES_NO,
			},
			{
				name: "joints",
				label: "6. Do you have a bone, joint or muscle problem that could get worse with exercise?",
				type: "choice",
				options: YES_NO,
			},
			{
				name: "supervisedOnly",
				label: "7. Has a doctor ever said you should only do medically supervised exercise?",
				type: "choice",
				options: YES_NO,
			},
			{ name: "healthDetails", label: "If you answered yes, give details", type: "textarea", optional: true },
			{
				name: "healthConsent",
				label: "I agree to TrainwithAwad using my health answers only to plan safe training and food for me.",
				type: "consent",
			},
		],
		note: "If you answer yes to any question, I’ll ask you to get the OK from your GP before we start.",
	},
	{
		title: "Ready to start?",
		questions: [
			{ name: "package", label: "Which package do you want?", type: "choice" },
			{
				name: "invest",
				label: "Are you ready to invest in that?",
				type: "choice",
				options: ["Yes, I’m ready", "Yes, but I have questions", "Not right now"],
			},
			{
				name: "commitment",
				label: "How committed are you, from 1 to 10?",
				type: "choice",
				options: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"],
			},
			{ name: "start", label: "When do you want to start?", type: "choice" },
			{ name: "extra", label: "Anything else you want me to know?", type: "textarea", optional: true },
			{
				name: "contactConsent",
				label: "I agree to be contacted about coaching and for my answers to be stored to assess my application. I’ve read the [privacy policy](/privacy) and [coaching terms](/terms).",
				type: "consent",
			},
		],
	},
];

/** A question label without its link markup, for plain-text contexts. */
export function plainLabel(label: string): string {
	return label.replace(/\[(.+?)\]\(.+?\)/g, "$1");
}
