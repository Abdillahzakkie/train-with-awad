// The seed-and-fallback for editable site content: every marketing page as an
// ordered list of typed sections whose `fields` hold the copy. An empty database
// renders exactly this. For a stored site, withDefaults() adds the pages,
// sections, and fields that ship here and the stored copy lacks.
//
// Section `type` values used here:
//   hero, plans, steps, features, stats, ebookTeaser, ebookList, packages,
//   photos, priceCard, legalBody, quotes, faqList, contactForm
// A section renders its `fields` by type; reordering sections or flipping
// `visible` changes what shows and where, with no code change.

import type { ISitePage, SiteContentData } from "@/types";
import { type ILegalContent, IN_PERSON_TERMS_CONTENT, PRIVACY_CONTENT, TERMS_CONTENT } from "./legal";

export const CONTACT_EMAIL = "trainwithawad@gmail.com";

const APPLY = { ctaLabel: "Apply for coaching", ctaHref: "/apply" };
const ASK_IN_PERSON = { ctaLabel: "Ask about in-person coaching", ctaHref: `mailto:${CONTACT_EMAIL}` };

const CLIENT_PHOTOS = [
	{ image: "/photos/client-1.jpg", alt: "A client before and after coaching" },
	{ image: "/photos/client-2.jpg", alt: "A second client before and after coaching" },
];
const AWAD_PHOTO = { image: "/photos/awad-transformation.jpg", alt: "Awad before and after, 55 kg to 85 kg" };

function section(id: string, type: string, order: number, fields: Record<string, unknown>) {
	return { id, type, order, visible: true, fields };
}

const home: ISitePage = {
	slug: "home",
	metaTitle: "TrainwithAwad: fitness coach and personal trainer",
	metaDescription:
		"Get fit. Skip the guesswork. Online coaching from £297, or I’ll come and train you at your gym in Northampton for £40 a session.",
	sections: [
		section("hero", "hero", 0, {
			eyebrow: "Online coaching, or I’ll come and train you at your gym in Northampton",
			title: "Get fit. Skip the guesswork.",
			lede: "Get in shape with a plan built around your body, your schedule and the food you eat. I check in every week so you never fall off.",
			...APPLY,
			image: "/photos/awad-gym-loading-plate.jpg",
			imageAlt: "Awad loading a weight plate in the gym",
		}),
		section("ways-to-train", "plans", 1, {
			eyebrow: "Coaching and ebooks",
			title: "How do you want to train?",
			sub: "Online with me, in person with me, or on your own with one of my ebooks.",
		}),
		section("how-it-works", "steps", 2, {
			eyebrow: "Getting started",
			title: "How it works",
			steps: [
				{ title: "Apply", body: "Five minutes of questions about your goals and training." },
				{ title: "Quick call", body: "Fifteen minutes to check we’re a good fit. No hard sell." },
				{
					title: "Get your plan",
					body: "Training, food targets and the coaching app, built for you. We check in every Sunday until your package ends.",
				},
			],
		}),
		section("client-photos", "photos", 3, {
			title: "Real brothers. Real change.",
			note: "Real clients. Results vary.",
			photos: CLIENT_PHOTOS,
		}),
		section("ebooks-teaser", "ebookTeaser", 4, { eyebrow: "", title: "Ebooks and free plans", sub: "" }),
	],
};

const about: ISitePage = {
	slug: "about",
	metaTitle: "About me",
	metaDescription:
		"I was the skinny guy. I went from 55 kg to 85 kg, and now I help other people get fit and in shape.",
	sections: [
		section("hero", "hero", 0, {
			eyebrow: "About me",
			title: "I was the skinny guy.",
			lede: "In 2021 I was 55 kilos. Glasses, clothes hanging off me, and I hated taking my shirt off. When I stopped guessing (proper training, enough food, every single week) things finally changed. Five years later I’m 85 kg. Now I’m a fitness coach and personal trainer, and I help people get fit and in shape without the guessing.",
			...APPLY,
			image: AWAD_PHOTO.image,
			imageAlt: AWAD_PHOTO.alt,
		}),
		section("stats", "stats", 1, {
			items: [
				{ value: "55 kg", label: "Me in 2021" },
				{ value: "85 kg", label: "Me in 2026" },
				{ value: "Northampton", label: "In person and online" },
			],
		}),
		section("how-he-works", "features", 2, {
			eyebrow: "How I coach",
			title: "Simple plan. Real food. No guessing.",
			points: [
				{
					title: "Your plan, not a copy",
					body: "I build it around your body, your job and the days you can actually train.",
				},
				{
					title: "I check your form",
					body: "Send me a video of your exercises and I’ll tell you what to fix.",
				},
				{
					title: "We check in every Sunday",
					body: "Good week or bad week, tell me the truth. We fix the plan and keep going.",
				},
				{
					title: "Eat the food you like",
					body: "You don’t have to live on chicken and rice. We work with the food you already eat.",
				},
			],
		}),
	],
};

const onlineCoaching: ISitePage = {
	slug: "online-coaching",
	metaTitle: "Online coaching",
	metaDescription:
		"A training plan built for you, food you actually like, and me checking in every week. 3, 4 or 6 months, from £297.",
	sections: [
		section("hero", "hero", 0, {
			eyebrow: "1:1 online coaching · 3, 4 or 6 months",
			title: "You train. I’ll take care of the plan.",
			lede: "I build your training, sort out your food and check in with you every week. You just have to show up.",
			...APPLY,
			image: "",
			imageAlt: "",
		}),
		// The owner writes these six steps in the admin; an empty step stays hidden.
		section("how-online-works", "steps", 1, {
			eyebrow: "",
			title: "How online coaching works",
			steps: Array.from({ length: 6 }, () => ({ title: "", body: "" })),
		}),
		section("included", "features", 2, {
			eyebrow: "Online coaching",
			title: "What you get",
			items: [
				{
					title: "Custom training plan",
					body: "Built for your goal, your gym and your week. It’s all in the app.",
				},
				{ title: "Form reviews on video", body: "Film your set, send it to me and I’ll tell you what to fix." },
				{
					title: "Weekly check-ins",
					body: "Every Sunday you tell me how the week went, and I send you my feedback.",
				},
				{
					title: "Message me any time",
					body: "Got a question? Ask. I aim to reply within 24 hours, Monday to Saturday.",
				},
				{
					title: "Halal-friendly nutrition",
					body: "Calorie and protein targets that fit the food you already eat.",
				},
				{
					title: "Plan adapts for Ramadan",
					body: "Your training and food change around fasting, so you keep your progress.",
				},
			],
		}),
		section("week", "steps", 3, {
			eyebrow: "Your week",
			title: "What a week looks like",
			steps: [
				{ title: "Train", body: "Open the app, follow the workout and write down your weights." },
				{ title: "Send me a video", body: "Not sure about an exercise? Film it and I’ll check it." },
				{ title: "Check in on Sunday", body: "Tell me how it went. I’ll change your plan if it needs it." },
			],
		}),
		section("packages", "packages", 4, {
			title: "Pick your package",
			packages: [
				{ name: "3 months", price: "£297", note: "Works out at £99 a month", ctaLabel: APPLY.ctaLabel },
				{ name: "4 months", price: "£396", note: "Works out at £99 a month", ctaLabel: APPLY.ctaLabel },
				{ name: "6 months", price: "£594", note: "Works out at £99 a month", ctaLabel: APPLY.ctaLabel },
			],
			note: "Pay by card, Klarna or Clearpay.",
		}),
	],
};

const inPersonCoaching: ISitePage = {
	slug: "in-person-coaching",
	metaTitle: "Personal training in Northampton",
	metaDescription: "I come to your gym in Northampton and train you one to one. £40 a session.",
	sections: [
		section("hero", "hero", 0, {
			eyebrow: "Personal training in Northampton · £40/session",
			title: "Your gym. Your goal. I’ll come to you.",
			lede: "Not sure what to do in the gym? I’ll meet you at yours and train you one to one. I’ll show you what to do, how to do it, and push you when it gets hard.",
			...ASK_IN_PERSON,
			image: "",
			imageAlt: "",
		}),
		section("sessions", "features", 1, {
			eyebrow: "One to one",
			title: "What you get",
			items: [
				{
					title: "I’m right next to you",
					body: "I show you each exercise and fix your form while you train.",
				},
				{
					title: "A session built for you",
					body: "Build muscle, lose the belly or just get fit. We train for your goal.",
				},
				{
					title: "We train at your gym",
					body: "You learn on the machines and weights you’ll use every week, so you know what to do when I’m not there.",
				},
			],
		}),
		section("first-session", "steps", 2, {
			eyebrow: "Getting started",
			title: "How it works",
			steps: [
				{ title: "Message me", body: "Tell me your goal, which gym you go to and when you’re free." },
				{
					title: "We sort out the gym",
					body: "We check your gym is happy for me to train you there. No membership yet? Join a gym that suits you and I’ll meet you there.",
				},
				{
					title: "We train",
					body: "We talk about your goal, I see how you move, then we get to work. Just bring gym clothes, trainers and some water.",
				},
			],
		}),
		section("price", "priceCard", 3, {
			title: "In-person coaching",
			priceLabel: "£40/session",
			body: "60 minutes, one to one, at your gym in Northampton. Your gym membership isn’t included. Want to train every week? Ask me for a regular slot.",
			...ASK_IN_PERSON,
			linkLabel: "Read the in-person training terms",
			linkHref: "/in-person-terms",
		}),
	],
};

const testimonials: ISitePage = {
	slug: "testimonials",
	metaTitle: "Results",
	metaDescription: "Real people. Real change. They put the work in, and your result could be next.",
	sections: [
		section("hero", "hero", 0, {
			eyebrow: "Results",
			title: "Real brothers. Real change.",
			lede: "They put the work in. Your result could be next.",
			...APPLY,
		}),
		section("photos", "photos", 1, {
			title: "",
			note: "Results vary.",
			photos: [...CLIENT_PHOTOS, AWAD_PHOTO],
		}),
		section("quotes", "quotes", 2, {}),
	],
};

const ebooks: ISitePage = {
	slug: "ebooks",
	metaTitle: "Ebooks | TrainwithAwad",
	metaDescription: "Training plans, halal recipes and a free 4-week plan you can start today.",
	sections: [
		section("hero", "hero", 0, {
			eyebrow: "Ebooks",
			title: "Ebooks and free plans",
			lede: "Want to do it on your own? Pick one, download it and start today.",
		}),
		section("list", "ebookList", 1, {}),
	],
};

const faq: ISitePage = {
	slug: "faq",
	metaTitle: "Questions",
	metaDescription: "How coaching works, what it costs and what you need to get started.",
	sections: [
		section("hero", "hero", 0, {
			eyebrow: "FAQ",
			title: "Got a question?",
			lede: "If yours isn’t here, message me on Instagram @trainwithawad.",
			...APPLY,
		}),
		section("list", "faqList", 1, {}),
	],
};

const contact: ISitePage = {
	slug: "contact",
	metaTitle: "Apply for coaching",
	metaDescription: "Tell me your goal and I’ll message you within 48 hours.",
	sections: [
		section("hero", "hero", 0, {
			eyebrow: "Apply",
			title: "Apply for coaching",
			lede: "Tell me your goal and I’ll message you within 48 hours.",
		}),
		section("form", "contactForm", 1, {
			title: "Apply for a founding spot.",
			body: "Takes about 5 minutes. Answer honestly so I can tell if we’re a good fit. If we are, I’ll message you within 48 hours to book a quick 15-minute call.",
			nextStart: "January group (4 Jan)",
		}),
	],
};

const checkin: ISitePage = {
	slug: "checkin",
	metaTitle: "Sunday check-in",
	metaDescription: "The weekly check-in for my coaching clients.",
	sections: [
		section("hero", "hero", 0, {
			eyebrow: "For my clients",
			title: "Sunday check-in",
			lede: "Takes about 5 minutes. Be honest: bad weeks are useful too. I’ll reply with your feedback on Monday.",
		}),
		section("form", "checkinForm", 1, {
			note: "Your answers go to me only. Read the [privacy policy](/privacy).",
			sentTitle: "Check-in sent.",
			sentBody: "Thanks. I’ll review it and send your feedback on Monday.",
		}),
	],
};

function legalPage(slug: string, copy: ILegalContent, metaDescription: string): ISitePage {
	return {
		slug,
		metaTitle: copy.title,
		metaDescription,
		sections: [
			section("hero", "hero", 0, { title: copy.title, lede: copy.updated }),
			section("body", "legalBody", 1, { intro: copy.intro, sections: copy.sections }),
		],
	};
}

export const DEFAULT_SITE_CONTENT: SiteContentData = {
	pages: {
		home,
		about,
		"online-coaching": onlineCoaching,
		"in-person-coaching": inPersonCoaching,
		testimonials,
		ebooks,
		faq,
		contact,
		checkin,
		privacy: legalPage(
			"privacy",
			PRIVACY_CONTENT,
			"What information TrainwithAwad collects, why, and what you can ask me to do with it.",
		),
		terms: legalPage("terms", TERMS_CONTENT, "The terms for TrainwithAwad 1:1 online coaching packages."),
		"in-person-terms": legalPage(
			"in-person-terms",
			IN_PERSON_TERMS_CONTENT,
			"The terms for one-to-one personal training sessions with Awad in Northampton.",
		),
	},
};

// Stored pages and sections the site no longer has.
const RETIRED_PAGES = ["legal"];
const RETIRED_SECTIONS: Record<string, string[]> = { home: ["lead-quote"], "online-coaching": ["price"] };

/**
 * Bring stored copy up to the shipped shape without touching what the owner
 * wrote: a stored field always wins, and a section the store lacks lands after
 * the section it follows by default. The admin can hide a section but not delete
 * one, so a missing section is always one the store has not seen yet.
 */
export function withDefaults(stored: SiteContentData): SiteContentData {
	const pages = { ...stored.pages };
	for (const slug of RETIRED_PAGES) delete pages[slug];

	for (const [slug, shipped] of Object.entries(DEFAULT_SITE_CONTENT.pages)) {
		const page = pages[slug];
		if (!page) {
			pages[slug] = shipped;
			continue;
		}
		const sections = page.sections
			.filter((item) => !RETIRED_SECTIONS[slug]?.includes(item.id))
			.sort((a, b) => a.order - b.order)
			.map((item) => {
				const match = shipped.sections.find((candidate) => candidate.id === item.id);
				// The region links that showed this name are gone.
				const { homeRegion: _retired, ...fields } = item.fields;
				return { ...item, fields: { ...match?.fields, ...fields } };
			});
		shipped.sections.forEach((item, i) => {
			if (sections.some((existing) => existing.id === item.id)) return;
			const before = shipped.sections.slice(0, i).map((earlier) => earlier.id);
			const at = Math.max(-1, ...sections.map((existing, j) => (before.includes(existing.id) ? j : -1)));
			sections.splice(at + 1, 0, item);
		});
		pages[slug] = { ...page, sections: sections.map((item, order) => ({ ...item, order })) };
	}
	return { pages };
}
