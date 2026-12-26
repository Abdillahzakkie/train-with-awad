import SiteRenderer from "@/libs/SiteRenderer";
import { getPage } from "@/server/data";
import { pageMetadata } from "../_metadata";

export const dynamic = "force-dynamic";

export const generateMetadata = () => pageMetadata("privacy", "/privacy");

export default async function PrivacyPage() {
	return <SiteRenderer page={await getPage("privacy")} />;
}
