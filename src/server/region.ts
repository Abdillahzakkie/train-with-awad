import "server-only";
import { headers } from "next/headers";
import { DEFAULT_REGION, pickZone } from "@/content/zones";
import type { IPackage } from "@/types";
import { getCoachingPackages, getPriceZones, type PublicPriceZone } from "./data";

export interface IRegion {
	// The online coaching packages at the main prices.
	packages: IPackage[];
	// Unset means the page's own prices.
	zone?: PublicPriceZone;
	// Saved with an application; unset when there are no zones.
	name?: string;
}

// The pricing zone for this request, from the country the host adds. Visitors
// are never told zones exist and cannot pick one, so the prices for other
// countries stay private. Route handlers pass their own request's headers.
export async function getRegion(requestHeaders?: Headers): Promise<IRegion> {
	const [zones, packages, from] = await Promise.all([
		getPriceZones({ publishedOnly: true }),
		getCoachingPackages(),
		requestHeaders ?? headers(),
	]);
	const zone = pickZone(zones, from.get("x-vercel-ip-country"));
	return { packages, zone, name: zones.length ? (zone?.name ?? DEFAULT_REGION) : undefined };
}
