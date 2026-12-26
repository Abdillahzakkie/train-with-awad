import { describe, expect, it } from "vitest";
import { ebookPrice, FAQS, PLANS } from "@/content";
import { DEFAULT_SITE_CONTENT, withDefaults } from "@/content/defaults";
import type { ISitePage, SiteContentData } from "@/types";

const ids = (page?: ISitePage) => page?.sections.map((section) => section.id);

describe("content modules", () => {
	it("has non-empty FAQs and plans", () => {
		expect(FAQS.length).toBeGreaterThan(0);
		expect(PLANS).toHaveLength(3);
	});

	it("shows a zero price as Free", () => {
		expect(ebookPrice(0)).toBe("Free");
		expect(ebookPrice(9.9)).toBe("£9.90");
	});
});

describe("withDefaults", () => {
	// A site saved before the packages, photos, and legal pages existed.
	const section = (id: string, type: string, order: number, fields = {}, visible = true) => ({
		id,
		type,
		order,
		visible,
		fields,
	});
	const stored: SiteContentData = {
		pages: {
			home: {
				slug: "home",
				metaTitle: "Mine",
				metaDescription: "Mine",
				sections: [
					section("ways-to-train", "plans", 1),
					section("hero", "hero", 0, { title: "My words", lede: "" }),
					section("how-it-works", "steps", 2),
					section("lead-quote", "leadQuote", 3),
					section("ebooks-teaser", "ebookTeaser", 4, {}, false),
				],
			},
			"online-coaching": {
				slug: "online-coaching",
				metaTitle: "Mine",
				metaDescription: "Mine",
				sections: [
					section("hero", "hero", 0),
					section("included", "features", 1),
					section("week", "steps", 2),
					section("price", "priceCard", 3),
				],
			},
			legal: { slug: "legal", metaTitle: "", metaDescription: "", sections: [] },
		},
	};
	const merged = withDefaults(structuredClone(stored));

	it("keeps the owner's words, including fields left blank, and fills only missing fields", () => {
		const hero = merged.pages.home?.sections[0]?.fields;
		expect(hero).toMatchObject({ title: "My words", lede: "", ctaHref: "/apply" });
		expect(merged.pages.home?.metaTitle).toBe("Mine");
	});

	it("puts new sections in place, drops retired ones, and keeps hidden ones hidden", () => {
		expect(ids(merged.pages.home)).toEqual([
			"hero",
			"ways-to-train",
			"how-it-works",
			"client-photos",
			"ebooks-teaser",
		]);
		expect(merged.pages.home?.sections.at(-1)?.visible).toBe(false);
		expect(ids(merged.pages["online-coaching"])).toEqual([
			"hero",
			"how-online-works",
			"included",
			"week",
			"packages",
		]);
	});

	it("adds missing pages, removes the old legal page, and settles after one pass", () => {
		expect(Object.keys(merged.pages).sort()).toEqual(Object.keys(DEFAULT_SITE_CONTENT.pages).sort());
		expect(withDefaults(structuredClone(merged))).toEqual(merged);
	});
});
