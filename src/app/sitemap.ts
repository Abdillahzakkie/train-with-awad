import type { MetadataRoute } from "next";
import { SITE_URL } from "@/constants/site";
import { getEbooks } from "@/server/data";

// Per request, so an ebook published in the admin appears without a deploy.
export const dynamic = "force-dynamic";

const PATHS = [
	"",
	"/about",
	"/online-coaching",
	"/in-person-coaching",
	"/results",
	"/ebooks",
	"/faq",
	"/apply",
	"/privacy",
	"/terms",
	"/in-person-terms",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const ebooks = await getEbooks({ publishedOnly: true });
	return [...PATHS, ...ebooks.map((ebook) => `/ebooks/${ebook.slug}`)].map((path) => ({ url: `${SITE_URL}${path}` }));
}
