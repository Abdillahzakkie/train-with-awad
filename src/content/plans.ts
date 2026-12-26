// The three "ways to train" cards on the home page, seeded into an empty
// database. priceLabel is display copy. ctaHref points at the page that sells
// each one.

export interface IPlan {
	name: string;
	priceLabel: string;
	blurb: string;
	features: string[];
	featured?: boolean;
	ctaHref: string;
}

export const PLANS: IPlan[] = [
	{
		name: "Online coaching",
		priceLabel: "From £297",
		blurb: "I build your plan. You do the work. We check in every week. 3, 4 or 6 months, and they all work out at £99 a month.",
		features: [
			"Custom training plan",
			"Halal-friendly nutrition",
			"Form reviews on video",
			"Message me any time",
			"Plan adapts for Ramadan",
		],
		featured: true,
		ctaHref: "/online-coaching",
	},
	{
		name: "In-person coaching",
		priceLabel: "£40/session",
		blurb: "I come to your gym in Northampton and train you there.",
		features: ["I show you every exercise", "I fix your form while you train", "We go at your pace"],
		ctaHref: "/in-person-coaching",
	},
	{
		name: "Ebooks",
		priceLabel: "From £9.99",
		blurb: "Want to do it yourself? Start here.",
		features: ["Training plans you can follow today", "50 halal recipes", "A free 4-week plan"],
		ctaHref: "/ebooks",
	},
];
