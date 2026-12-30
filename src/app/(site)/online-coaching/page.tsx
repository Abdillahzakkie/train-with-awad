import SiteRenderer from "@/libs/SiteRenderer";
import { getPage } from "@/server/data";
import { getRegion } from "@/server/region";
import { pageMetadata } from "../_metadata";

export const dynamic = "force-dynamic";

export const generateMetadata = () => pageMetadata("online-coaching", "/online-coaching");

export default async function OnlineCoachingPage() {
	const [page, region] = await Promise.all([getPage("online-coaching"), getRegion()]);
	return <SiteRenderer page={page} region={region} />;
}
