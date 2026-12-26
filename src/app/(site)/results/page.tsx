import SiteRenderer from "@/libs/SiteRenderer";
import { getPage, getTestimonials } from "@/server/data";
import { pageMetadata } from "../_metadata";

export const dynamic = "force-dynamic";

export const generateMetadata = () => pageMetadata("testimonials", "/results");

export default async function ResultsPage() {
	const [page, testimonials] = await Promise.all([getPage("testimonials"), getTestimonials({ publishedOnly: true })]);
	return <SiteRenderer page={page} testimonials={testimonials} />;
}
