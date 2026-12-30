import type { IApplicationStep } from "@/content/application";

// The clients' weekly check-in, one definition for the form, the server
// validation, and the admin's read view. The questions are the ones the owner's
// clients already know from his previous site.

const upTo = (last: number, first = 1) => Array.from({ length: last - first + 1 }, (_, i) => String(first + i));

export const CHECKIN_STEPS: IApplicationStep[] = [
	{
		title: "About you",
		questions: [
			{ name: "name", label: "Your full name", type: "text" },
			{ name: "email", label: "Your email", hint: "The one you use in Everfit.", type: "email" },
		],
	},
	{
		title: "Body",
		questions: [
			{
				name: "weight",
				label: "Morning weight this week (kg)",
				hint: "Average of your weigh-ins, or today’s if you only did one.",
				type: "decimal",
				min: 30,
				max: 300,
			},
			{
				name: "waist",
				label: "Waist at belly-button level (cm)",
				hint: "Every 2 weeks is fine.",
				type: "decimal",
				min: 30,
				max: 300,
				optional: true,
			},
			{
				name: "photos",
				label: "Progress photos",
				hint: "Upload front, side and back photos in Everfit every 2 weeks.",
				type: "choice",
				options: ["Yes, uploaded", "Not this week"],
			},
		],
	},
	{
		title: "Training",
		questions: [
			{
				name: "sessions",
				label: "How many planned sessions did you complete?",
				type: "choice",
				options: ["0", "1", "2", "3", "4", "5+"],
			},
			{
				name: "trainingFeel",
				label: "How did training feel overall?",
				hint: "1 = awful, 5 = great",
				type: "choice",
				options: upTo(5),
			},
			{ name: "pain", label: "Any pain, niggles or injuries?", hint: "Write “None” if none.", type: "text" },
			{
				name: "lift",
				label: "Any lift you want me to check?",
				hint: "Send the video in Everfit chat and name it here.",
				type: "text",
				optional: true,
			},
		],
	},
	{
		title: "Food",
		questions: [
			{ name: "proteinDays", label: "Days you hit your protein target", type: "choice", options: upTo(7, 0) },
			{ name: "calorieDays", label: "Days within your calorie target", type: "choice", options: upTo(7, 0) },
			{
				name: "hunger",
				label: "Hunger levels",
				hint: "1 = always hungry, 5 = never hungry",
				type: "choice",
				options: upTo(5),
			},
			{ name: "hardestFood", label: "Hardest meal or moment for food this week?", type: "textarea" },
		],
	},
	{
		title: "Recovery and life",
		questions: [
			{
				name: "sleep",
				label: "Average sleep per night",
				type: "choice",
				options: ["Under 5 h", "5–6 h", "6–7 h", "7–8 h", "8 h+"],
			},
			{
				name: "energy",
				label: "Energy levels",
				hint: "1 = drained, 5 = full of energy",
				type: "choice",
				options: upTo(5),
			},
			{
				name: "stress",
				label: "Stress levels",
				hint: "1 = calm, 5 = very stressed",
				type: "choice",
				options: upTo(5),
			},
			{ name: "steps", label: "Average daily steps", type: "text", optional: true },
		],
	},
	{
		title: "Reflection",
		questions: [
			{ name: "win", label: "Biggest win this week?", type: "textarea" },
			{ name: "obstacles", label: "What got in the way?", type: "textarea" },
			{
				name: "requests",
				label: "Anything you want me to change or explain?",
				type: "textarea",
				optional: true,
			},
			{
				name: "confidence",
				label: "How confident are you about next week?",
				hint: "1 = not at all, 10 = fully",
				type: "choice",
				options: upTo(10),
			},
		],
	},
];
