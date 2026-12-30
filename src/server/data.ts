import "server-only";
import { cache } from "react";
import { EBOOK_LINKS, type IEbook, type IFaq, type IPlan, type ITestimonial } from "@/content";
import { DEFAULT_SITE_CONTENT, withDefaults } from "@/content/defaults";
import type { IPriceZone } from "@/content/zones";
import type { IPackage, ISitePage, SiteContentData } from "@/types";
import { connectToDatabase } from "./db/connect";
import { Ebook } from "./models/Ebook";
import { Faq } from "./models/Faq";
import { Plan } from "./models/Plan";
import { PriceZone } from "./models/PriceZone";
import { SiteContent } from "./models/SiteContent";
import { Testimonial } from "./models/Testimonial";

// Plain, serializable objects for React Server Components: Mongo _id -> id, with
// no __v or Mongoose timestamp internals.
// biome-ignore lint/suspicious/noExplicitAny: lean() returns loosely-typed docs.
function clean<T extends Record<string, any>>(doc: T) {
	const { _id, __v, createdAt, updatedAt, ...rest } = doc;
	return { id: String(_id), ...rest };
}

interface ListOpts {
	publishedOnly?: boolean;
}

// The public shape of each record: the content-module fields plus the stored id,
// order, and status. Mongoose 9's lean() types the DB branch as a union TS can't
// narrow, so each getter casts its cleaned docs to these (the runtime shape is
// identical — clean() strips _id/__v/timestamps, leaving exactly these fields).
type Status = "Draft" | "Published";
export type PublicEbook = IEbook & { id: string; order: number; status: Status };
export type PublicTestimonial = ITestimonial & { id: string; order: number; status: Status };
export type PublicFaq = IFaq & { id: string; order: number; status: Status };
export type PublicPlan = IPlan & { id: string; order: number; status: Status; featured: boolean };

export type PublicPriceZone = IPriceZone & { id: string; order: number; status: Status };

/** The editable page copy, falling back to DEFAULT_SITE_CONTENT when none is stored. */
export async function getSiteContent(): Promise<SiteContentData> {
	return (await getStoredContent()).data;
}

/** The page copy with its version, which a save must name; null before the first save. */
export const getStoredContent = cache(async (): Promise<{ data: SiteContentData; version: string | null }> => {
	await connectToDatabase();
	const doc = await SiteContent.findOne({ key: "site" }).lean<{ data: SiteContentData; updatedAt: Date }>();
	if (!doc) return { data: DEFAULT_SITE_CONTENT, version: null };
	return { data: withDefaults(doc.data), version: doc.updatedAt.toISOString() };
});

/** One page's copy. Every shipped slug exists: withDefaults fills any the store lacks. */
export async function getPage(slug: string): Promise<ISitePage> {
	const page = (await getSiteContent()).pages[slug];
	if (!page) throw new Error(`No site content for page "${slug}".`);
	return page;
}

/** Whether the owner has switched off the page section that shows a list. */
export async function isSectionHidden(slug: string, type: string): Promise<boolean> {
	return (await getPage(slug)).sections.some((item) => item.type === type && !item.visible);
}

/** The packages the online coaching page sells, at the page's own prices. */
export async function getCoachingPackages(): Promise<IPackage[]> {
	const page = await getPage("online-coaching");
	const section = page.sections.find((item) => item.type === "packages");
	return (section?.fields.packages ?? []) as IPackage[];
}

// An empty result stays empty: when nothing is published, the site shows nothing.

export async function getEbooks(opts: ListOpts = {}): Promise<PublicEbook[]> {
	await connectToDatabase();
	const q = opts.publishedOnly ? { status: "Published" as const } : {};
	const docs = await Ebook.find(q).sort({ order: 1, createdAt: -1 }).lean();
	return (docs.map(clean) as unknown as PublicEbook[]).map((ebook) => ({
		...ebook,
		buyUrl: ebook.buyUrl || EBOOK_LINKS[ebook.slug]?.buyUrl || "",
		cover: ebook.cover || EBOOK_LINKS[ebook.slug]?.cover || "",
	}));
}

export async function getTestimonials(opts: ListOpts = {}): Promise<PublicTestimonial[]> {
	await connectToDatabase();
	const q = opts.publishedOnly ? { status: "Published" as const } : {};
	const docs = await Testimonial.find(q).sort({ order: 1, createdAt: -1 }).lean();
	return docs.map(clean) as unknown as PublicTestimonial[];
}

export async function getFaqs(opts: ListOpts = {}): Promise<PublicFaq[]> {
	await connectToDatabase();
	const q = opts.publishedOnly ? { status: "Published" as const } : {};
	const docs = await Faq.find(q).sort({ order: 1, createdAt: -1 }).lean();
	return docs.map(clean) as unknown as PublicFaq[];
}

export async function getPlans(opts: ListOpts = {}): Promise<PublicPlan[]> {
	await connectToDatabase();
	const q = opts.publishedOnly ? { status: "Published" as const } : {};
	const docs = await Plan.find(q).sort({ order: 1, createdAt: -1 }).lean();
	return docs.map(clean) as unknown as PublicPlan[];
}

export async function getPriceZones(opts: ListOpts = {}): Promise<PublicPriceZone[]> {
	await connectToDatabase();
	const q = opts.publishedOnly ? { status: "Published" as const } : {};
	const docs = await PriceZone.find(q).sort({ order: 1, createdAt: 1 }).lean();
	return docs.map(clean) as unknown as PublicPriceZone[];
}
