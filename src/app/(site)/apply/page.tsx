import SiteRenderer from "@/libs/SiteRenderer";
import { getSiteContent } from "@/server/data";
import type { IPackage } from "@/types";
import { pageMetadata } from "../_metadata";

export const dynamic = "force-dynamic";

export const generateMetadata = () => pageMetadata("contact", "/apply");

interface IPageProps {
	searchParams: Promise<{ package?: string | string[] }>;
}

export default async function ApplyPage({ searchParams }: IPageProps) {
	const [{ pages }, { package: chosen }] = await Promise.all([getSiteContent(), searchParams]);
	const page = pages.contact;
	if (!page) return null;

	// The form offers the packages the online coaching page sells, so a price
	// change in the admin reaches both.
	const stored = pages["online-coaching"]?.sections.find((section) => section.type === "packages")?.fields.packages;
	const packages = ((stored ?? []) as IPackage[]).filter((item) => item.name);
	const label = (item: IPackage) => `${item.name}, ${item.price}`;
	const match = packages.find((item) => item.name === chosen);

	return (
		<SiteRenderer
			page={page}
			packageOptions={[...packages.map(label), "Not sure yet"]}
			chosenPackage={match && label(match)}
		/>
	);
}
