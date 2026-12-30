import type { Metadata } from "next";
import SiteRenderer from "@/libs/SiteRenderer";
import { getPage } from "@/server/data";
import { pageMetadata } from "../_metadata";

export const dynamic = "force-dynamic";

// For clients who have the link: kept out of search, the menu, and the sitemap.
export async function generateMetadata(): Promise<Metadata> {
	return { ...(await pageMetadata("checkin", "/checkin")), robots: { index: false, follow: false } };
}

export default async function CheckinPage() {
	return <SiteRenderer page={await getPage("checkin")} />;
}
