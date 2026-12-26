import SiteRenderer from "@/libs/SiteRenderer";
import { getPage } from "@/server/data";
import { pageMetadata } from "../_metadata";

export const dynamic = "force-dynamic";

export const generateMetadata = () => pageMetadata("terms", "/terms");

export default async function TermsPage() {
	return <SiteRenderer page={await getPage("terms")} />;
}
