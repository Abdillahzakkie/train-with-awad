import SiteRenderer from "@/libs/SiteRenderer";
import { getPage } from "@/server/data";
import { pageMetadata } from "../_metadata";

export const dynamic = "force-dynamic";

export const generateMetadata = () => pageMetadata("in-person-coaching", "/in-person-coaching");

export default async function InPersonCoachingPage() {
	return <SiteRenderer page={await getPage("in-person-coaching")} />;
}
