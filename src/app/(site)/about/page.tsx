import SiteRenderer from "@/libs/SiteRenderer";
import { getPage } from "@/server/data";
import { pageMetadata } from "../_metadata";

export const dynamic = "force-dynamic";

export const generateMetadata = () => pageMetadata("about", "/about");

export default async function AboutPage() {
	return <SiteRenderer page={await getPage("about")} />;
}
