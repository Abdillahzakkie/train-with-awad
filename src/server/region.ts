import "server-only";
import { headers } from "next/headers";
import { pickZone } from "@/content/zones";
import type { IPackage } from "@/types";
import { getPage, getPriceZones, type PublicPriceZone } from "./data";

export interface IRegion {
	zones: PublicPriceZone[];
	// The online coaching packages at the main prices, and the name for those prices.
	packages: IPackage[];
	mainName: string;
	// Unset means the page's own prices.
	zone?: PublicPriceZone;
}

// The pricing zone for this request. The host adds the visitor's country; a pick
// from the region links wins. The pick rides in the address, not a cookie: the
// privacy policy says the site sets none.
export async function getRegion(chosen?: string | string[]): Promise<IRegion> {
	const [zones, page, requestHeaders] = await Promise.all([
		getPriceZones({ publishedOnly: true }),
		getPage("online-coaching"),
		headers(),
	]);
	const fields = page.sections.find((section) => section.type === "packages")?.fields;
	const pick = typeof chosen === "string" ? chosen : undefined;
	return {
		zones,
		packages: (fields?.packages ?? []) as IPackage[],
		mainName: (fields?.homeRegion as string) || "Main prices",
		zone: pickZone(zones, pick, requestHeaders.get("x-vercel-ip-country")),
	};
}
