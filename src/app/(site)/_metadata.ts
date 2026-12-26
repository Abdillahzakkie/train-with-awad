import type { Metadata } from "next";
import { SITE_URL } from "@/constants/site";
import { getPage } from "@/server/data";

const BRAND = "TrainwithAwad";

// One title and description for the browser tab, search results, and shared-link
// previews. The brand is added only when the title does not already carry it.
export function shareMetadata(title: string, description: string, path: string): Metadata {
	const full = title.toLowerCase().includes(BRAND.toLowerCase()) ? title : `${title} | ${BRAND}`;
	return {
		title: { absolute: full },
		description,
		openGraph: { type: "website", siteName: BRAND, title: full, description, url: `${SITE_URL}${path}` },
	};
}

// The same, from the title and search description saved in the admin.
export async function pageMetadata(slug: string, path: string): Promise<Metadata> {
	const page = await getPage(slug);
	return shareMetadata(page.metaTitle, page.metaDescription, path);
}
