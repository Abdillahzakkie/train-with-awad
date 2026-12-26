import SiteRenderer from "@/libs/SiteRenderer";
import { getEbooks, getPage } from "@/server/data";
import { pageMetadata } from "../_metadata";

export const dynamic = "force-dynamic";

export const generateMetadata = () => pageMetadata("ebooks", "/ebooks");

export default async function EbooksPage() {
	const [page, ebooks] = await Promise.all([getPage("ebooks"), getEbooks({ publishedOnly: true })]);
	return <SiteRenderer page={page} ebooks={ebooks} />;
}
