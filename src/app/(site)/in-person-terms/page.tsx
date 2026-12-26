import SiteRenderer from "@/libs/SiteRenderer";
import { getPage } from "@/server/data";
import { pageMetadata } from "../_metadata";

export const dynamic = "force-dynamic";

export const generateMetadata = () => pageMetadata("in-person-terms", "/in-person-terms");

export default async function InPersonTermsPage() {
	return <SiteRenderer page={await getPage("in-person-terms")} />;
}
