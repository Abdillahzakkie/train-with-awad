import "server-only";
import { headers } from "next/headers";
import { pickZone } from "@/content/zones";
import { getPriceZones, type PublicPriceZone } from "./data";

export interface IRegion {
	zones: PublicPriceZone[];
	// Unset means the page's own prices.
	zone?: PublicPriceZone;
}

// The pricing zone for this request. The host adds the visitor's country; a pick
// from the region links wins. The pick rides in the address, not a cookie: the
// privacy policy says the site sets none.
export async function getRegion(chosen?: string | string[]): Promise<IRegion> {
	const [zones, requestHeaders] = await Promise.all([getPriceZones({ publishedOnly: true }), headers()]);
	const pick = typeof chosen === "string" ? chosen : undefined;
	return { zones, zone: pickZone(zones, pick, requestHeaders.get("x-vercel-ip-country")) };
}
