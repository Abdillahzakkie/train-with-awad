import { zonePackages } from "@/content/zones";
import SiteRenderer from "@/libs/SiteRenderer";
import { getCoachingPackages, getPage } from "@/server/data";
import { getRegion } from "@/server/region";
import type { IPackage } from "@/types";
import { pageMetadata } from "../_metadata";

export const dynamic = "force-dynamic";

export const generateMetadata = () => pageMetadata("contact", "/apply");

interface IPageProps {
	searchParams: Promise<{ package?: string | string[]; region?: string | string[] }>;
}

export default async function ApplyPage({ searchParams }: IPageProps) {
	const { package: chosen, region: pick } = await searchParams;
	const [page, stored, region] = await Promise.all([getPage("contact"), getCoachingPackages(), getRegion(pick)]);

	// The form offers the packages the online coaching page sells, so a price
	// change in the admin reaches both.
	const packages = zonePackages(stored, region.zone).filter((item) => item.name);
	const label = (item: IPackage) => `${item.name}, ${item.price}`;
	const match = packages.find((item) => item.name === chosen);

	return (
		<SiteRenderer
			page={page}
			packageOptions={[...packages.map(label), "Not sure yet"]}
			chosenPackage={match && label(match)}
			region={region}
		/>
	);
}
