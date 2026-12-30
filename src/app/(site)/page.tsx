import { SITE_URL } from "@/constants/site";
import SiteRenderer from "@/libs/SiteRenderer";
import { getEbooks, getPage, getPlans } from "@/server/data";
import { getRegion } from "@/server/region";
import { pageMetadata } from "./_metadata";

// Rendered per request so admin edits to content, order, and visibility show at
// once, and the build never needs the database.
export const dynamic = "force-dynamic";

export const generateMetadata = () => pageMetadata("home", "");

// Organization JSON-LD for search (ARCHITECTURE.md §5).
const ORG_LD = {
	"@context": "https://schema.org",
	"@type": "Organization",
	name: "TrainwithAwad",
	description: "Fitness coach and personal trainer. Online and in Northampton.",
	url: SITE_URL,
	areaServed: "Northampton",
};

interface IPageProps {
	searchParams: Promise<{ region?: string | string[] }>;
}

export default async function HomePage({ searchParams }: IPageProps) {
	const { region: chosen } = await searchParams;
	const [page, plans, ebooks, region] = await Promise.all([
		getPage("home"),
		getPlans({ publishedOnly: true }),
		getEbooks({ publishedOnly: true }),
		getRegion(chosen),
	]);

	return (
		<>
			{/* biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD is serialized from a trusted constant. */}
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG_LD) }} />
			<SiteRenderer page={page} plans={plans} ebooks={ebooks} region={region} />
		</>
	);
}
