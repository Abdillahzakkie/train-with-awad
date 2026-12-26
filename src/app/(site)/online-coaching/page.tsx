import SiteRenderer from "@/libs/SiteRenderer";
import { getPage } from "@/server/data";
import { pageMetadata } from "../_metadata";

export const dynamic = "force-dynamic";

export const generateMetadata = () => pageMetadata("online-coaching", "/online-coaching");

export default async function OnlineCoachingPage() {
	return <SiteRenderer page={await getPage("online-coaching")} />;
}
