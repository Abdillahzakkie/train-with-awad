import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Button, Hero, Hint, Media, Price, Section } from "@/components";
import { ebookPrice } from "@/content";
import { getEbooks } from "@/server/data";
import { shareMetadata } from "../../_metadata";

export const dynamic = "force-dynamic";

interface IPageProps {
	params: Promise<{ slug: string }>;
}

async function findEbook({ params }: IPageProps) {
	const { slug } = await params;
	return (await getEbooks({ publishedOnly: true })).find((item) => item.slug === slug);
}

export async function generateMetadata(props: IPageProps): Promise<Metadata> {
	const ebook = await findEbook(props);
	if (!ebook) return { title: "Ebook not found" };
	return shareMetadata(ebook.title, ebook.blurb, `/ebooks/${ebook.slug}`);
}

const LAYOUT: React.CSSProperties = {
	display: "flex",
	flexWrap: "wrap",
	gap: "var(--tw-gap)",
	alignItems: "flex-start",
};
const DETAIL: React.CSSProperties = {
	flex: "1 1 320px",
	minWidth: 0,
	display: "flex",
	flexDirection: "column",
	alignItems: "flex-start",
	gap: "var(--tw-gap)",
};
const COVER: React.CSSProperties = {
	flex: "0 1 300px",
	minWidth: 0,
	border: "1px solid var(--tw-line)",
	borderRadius: "var(--tw-radius)",
};

export default async function EbookPage(props: IPageProps) {
	const ebook = await findEbook(props);
	if (!ebook) {
		notFound();
	}

	const free = ebook.priceGBP === 0;
	const price = ebookPrice(ebook.priceGBP);
	const jsonLd = {
		"@context": "https://schema.org",
		"@type": "Product",
		name: ebook.title,
		description: ebook.blurb,
		offers: {
			"@type": "Offer",
			price: ebook.priceGBP.toFixed(2),
			priceCurrency: "GBP",
			availability: "https://schema.org/InStock",
		},
	};

	return (
		<>
			{/* The ebook title is the page's single h1, via Hero. */}
			<Hero eyebrow="Ebook" title={ebook.title} lede={ebook.blurb} />
			<Section>
				{/* biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD is serialized server-side; "<" is escaped so admin copy cannot close the script. */}
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
				/>
				<div style={LAYOUT}>
					{ebook.cover && <Media src={ebook.cover} alt={`${ebook.title} cover`} style={COVER} />}
					<div style={DETAIL}>
						<Price style={{ fontSize: "var(--tw-fs-xl)" }}>{price}</Price>
						{ebook.buyUrl && (
							<Button as="a" href={ebook.buyUrl} variant="primary" size="lg">
								{free ? "Get it free" : `Buy for ${price}`}
							</Button>
						)}
						{!free && <Hint>You pay safely through Payhip and get your PDF straight away.</Hint>}
					</div>
				</div>
			</Section>
		</>
	);
}
