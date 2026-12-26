import SiteRenderer from "@/libs/SiteRenderer";
import { getPage } from "@/server/data";
import { getRegion } from "@/server/region";
import { pageMetadata } from "../_metadata";

export const dynamic = "force-dynamic";

export const generateMetadata = () => pageMetadata("online-coaching", "/online-coaching");

interface IPageProps {
	searchParams: Promise<{ region?: string | string[] }>;
}

export default async function OnlineCoachingPage({ searchParams }: IPageProps) {
	const { region: chosen } = await searchParams;
	const [page, region] = await Promise.all([getPage("online-coaching"), getRegion(chosen)]);
	return <SiteRenderer page={page} region={region} />;
}
