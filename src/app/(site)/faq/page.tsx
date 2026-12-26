import SiteRenderer from "@/libs/SiteRenderer";
import { getFaqs, getPage } from "@/server/data";
import { pageMetadata } from "../_metadata";

export const dynamic = "force-dynamic";

export const generateMetadata = () => pageMetadata("faq", "/faq");

export default async function FaqPage() {
	const [page, faqs] = await Promise.all([getPage("faq"), getFaqs({ publishedOnly: true })]);
	return <SiteRenderer page={page} faqs={faqs} />;
}
