import { Fragment, type ReactNode } from "react";
import {
	Button,
	Card,
	Ebook,
	Faq,
	FaqItem,
	Grid,
	Hero,
	Hint,
	type IPhoto,
	Photos,
	Plan,
	Plans,
	Price,
	Quote,
	Regions,
	RichText,
	Section,
	Stat,
	Step,
	Steps,
} from "@/components";
import { ebookPrice } from "@/content";
import { DEFAULT_REGION, zoneCard, zonePackages } from "@/content/zones";
import ApplyWrapper from "@/libs/ApplyWrapper";
import CheckinWrapper from "@/libs/CheckinWrapper";
import type { PublicEbook, PublicFaq, PublicPlan, PublicTestimonial } from "@/server/data";
import type { IRegion } from "@/server/region";
import type { IPackage, ISitePage, ISiteSection } from "@/types";

// Renders a page from the editable content model: sections in `order`, with
// `visible:false` skipped, each `type` mapped to the existing component and its
// text pulled from `fields`. List-backed sections (plans, ebook teaser, quotes,
// FAQ) take their rows from the collections passed in; the contact form renders
// the client wrapper.

interface ISiteCollections {
	plans: PublicPlan[];
	testimonials: PublicTestimonial[];
	faqs: PublicFaq[];
	ebooks: PublicEbook[];
	// The application form's package answers, and the one a package button chose.
	packageOptions: string[];
	chosenPackage?: string;
	// The pricing zone for this visitor; unset on pages that show no zoned prices.
	region?: IRegion;
}

interface IProps extends Partial<ISiteCollections> {
	page: ISitePage;
}

// Fixed per-page layout the content model does not carry.
const LAYOUT: Record<string, { heroCenter?: boolean; featureCols?: 2 | 3 | 4 }> = {
	about: { featureCols: 2 },
	testimonials: { heroCenter: true },
	faq: { heroCenter: true },
};

interface ICopyItem {
	title: string;
	body: string;
}

function str(fields: Record<string, unknown>, key: string): string {
	const value = fields[key];
	return typeof value === "string" ? value : "";
}

function list<T>(fields: Record<string, unknown>, key: string): T[] {
	const value = fields[key];
	return Array.isArray(value) ? (value as T[]) : [];
}

function initials(name: string): string {
	return name
		.split(" ")
		.map((word) => word[0])
		.join("")
		.slice(0, 2)
		.toUpperCase();
}

// Action-led plan link text, derived until a ctaLabel field lands in plans.
function planCta(name: string, href: string): string {
	return href === "/ebooks" ? "Browse the ebooks" : `See ${name.toLowerCase()}`;
}

function renderSection(section: ISiteSection, page: ISitePage, collections: ISiteCollections): ReactNode {
	const f = section.fields;
	const layout = LAYOUT[page.slug] ?? {};
	const { region } = collections;
	const zone = region?.zone;
	const hasZones = region !== undefined && region.zones.length > 0;
	const regionName = hasZones ? (zone?.name ?? DEFAULT_REGION) : undefined;
	// Carry the region to the next page so it shows the same prices.
	const regionQuery = regionName ? `region=${encodeURIComponent(regionName)}` : "";
	const regions = (anchor: string) =>
		hasZones && (
			<Regions
				defaultName={region.mainName}
				names={region.zones.map((item) => item.name)}
				current={zone?.name}
				anchor={anchor}
			/>
		);

	switch (section.type) {
		case "hero": {
			const label = str(f, "ctaLabel");
			return (
				<Hero
					eyebrow={str(f, "eyebrow")}
					title={str(f, "title")}
					lede={str(f, "lede")}
					center={layout.heroCenter}
					image={str(f, "image")}
					imageAlt={str(f, "imageAlt")}
				>
					{label && (
						<Button as="a" href={str(f, "ctaHref") || "/apply"} variant="primary" size="lg">
							{label}
						</Button>
					)}
				</Hero>
			);
		}

		case "plans":
			return (
				<Section id="plans" eyebrow={str(f, "eyebrow")} title={str(f, "title")} sub={str(f, "sub")}>
					{regions("plans")}
					<Plans>
						{collections.plans.map((plan) => {
							const main = { price: plan.priceLabel, text: plan.blurb };
							const zoned = region !== undefined && plan.ctaHref === "/online-coaching";
							const card = zoned ? zoneCard(main, region.packages, zone) : main;
							return (
								<Plan
									key={plan.id}
									name={plan.name}
									price={card.price}
									desc={card.text}
									features={plan.features}
									featured={plan.featured}
									tag={plan.featured ? "Most popular" : undefined}
								>
									<Button
										as="a"
										href={zoned && regionQuery ? `${plan.ctaHref}?${regionQuery}` : plan.ctaHref}
										variant="outline"
										block
									>
										{planCta(plan.name, plan.ctaHref)}
									</Button>
								</Plan>
							);
						})}
					</Plans>
				</Section>
			);

		case "packages": {
			const note = zone ? zone.payNote : str(f, "note");
			return (
				<Section id="packages" title={str(f, "title")}>
					{regions("packages")}
					<Plans>
						{zonePackages(list<IPackage>(f, "packages"), zone)
							.filter((item) => item.name)
							.map((item) => (
								<Plan key={item.name} name={item.name} price={item.price} desc={item.note}>
									<Button
										as="a"
										href={`/apply?package=${encodeURIComponent(item.name)}${regionQuery && `&${regionQuery}`}`}
										variant="primary"
										block
										aria-label={`${item.ctaLabel}, ${item.name}`}
									>
										{item.ctaLabel}
									</Button>
								</Plan>
							))}
					</Plans>
					{note && <p>{note}</p>}
				</Section>
			);
		}

		case "photos": {
			const photos = list<IPhoto>(f, "photos").filter((photo) => photo.image);
			if (!photos.length) return null;
			return (
				<Section title={str(f, "title")}>
					<Photos photos={photos} />
					{str(f, "note") && <Hint>{str(f, "note")}</Hint>}
				</Section>
			);
		}

		case "steps": {
			const steps = list<ICopyItem>(f, "steps").filter((step) => step.title || step.body);
			if (!steps.length) return null;
			return (
				<Section eyebrow={str(f, "eyebrow")} title={str(f, "title")}>
					<Steps columns={3}>
						{steps.map((step, i) => (
							<Step key={step.title} num={i + 1} title={step.title}>
								{step.body}
							</Step>
						))}
					</Steps>
				</Section>
			);
		}

		case "features": {
			const items = list<ICopyItem>(f, "items");
			const points = items.length ? items : list<ICopyItem>(f, "points");
			return (
				<Section eyebrow={str(f, "eyebrow")} title={str(f, "title")}>
					<Grid $cols={layout.featureCols ?? 3}>
						{points
							.filter((item) => item.title || item.body)
							.map((item) => (
								<Card key={item.title} icon title={item.title}>
									<p>{item.body}</p>
								</Card>
							))}
					</Grid>
				</Section>
			);
		}

		case "stats":
			return (
				<Section>
					<Grid $cols={3}>
						{list<{ value: string; label: string }>(f, "items")
							.filter((stat) => stat.value || stat.label)
							.map((stat) => (
								<Stat key={stat.label} value={stat.value} label={stat.label} />
							))}
					</Grid>
				</Section>
			);

		case "priceCard":
			return (
				<Section>
					<Card icon title={str(f, "title")}>
						<Price>{str(f, "priceLabel")}</Price>
						<p>{str(f, "body")}</p>
						{str(f, "linkLabel") && (
							<p>
								<a href={str(f, "linkHref")}>{str(f, "linkLabel")}</a>
							</p>
						)}
						<Button as="a" href={str(f, "ctaHref") || "/apply"} variant="primary" style={{ marginTop: 16 }}>
							{str(f, "ctaLabel")}
						</Button>
					</Card>
				</Section>
			);

		case "ebookTeaser":
			return (
				<Section eyebrow={str(f, "eyebrow")} title={str(f, "title")} sub={str(f, "sub")}>
					<Grid $cols={3}>
						{collections.ebooks.map((ebook) => (
							<Ebook key={ebook.slug} title={ebook.title} blurb={ebook.blurb} cover={ebook.cover}>
								<Price>{ebookPrice(ebook.priceGBP)}</Price>
								<Button
									as="a"
									href={`/ebooks/${ebook.slug}`}
									variant="outline"
									aria-label={`View ${ebook.title}`}
								>
									View
								</Button>
							</Ebook>
						))}
					</Grid>
					<Button as="a" href="/ebooks" variant="ghost">
						Browse all ebooks
					</Button>
				</Section>
			);

		case "ebookList":
			return (
				<Section>
					<Grid $cols={3}>
						{collections.ebooks.map((ebook) => (
							<a
								key={ebook.slug}
								href={`/ebooks/${ebook.slug}`}
								style={{ color: "inherit", textDecoration: "none" }}
							>
								<Ebook
									title={ebook.title}
									blurb={ebook.blurb}
									cover={ebook.cover}
									style={{ height: "100%" }}
								>
									<Price>{ebookPrice(ebook.priceGBP)}</Price>
									<span>View the ebook</span>
								</Ebook>
							</a>
						))}
					</Grid>
				</Section>
			);

		case "quotes":
			if (!collections.testimonials.length) return null;
			return (
				<Section>
					<Grid $cols={2}>
						{collections.testimonials.map((item) => (
							<Quote
								key={item.id}
								stars={item.rating || undefined}
								name={item.name}
								meta={item.detail}
								avatar={initials(item.name)}
							>
								{item.quote}
							</Quote>
						))}
					</Grid>
				</Section>
			);

		case "faqList":
			return (
				<Section>
					<Faq>
						{collections.faqs.map((item, i) => (
							<FaqItem key={item.question} question={item.question} defaultOpen={i === 0}>
								{item.answer}
							</FaqItem>
						))}
					</Faq>
				</Section>
			);

		case "legalBody":
			return (
				<Section>
					<RichText>{str(f, "intro")}</RichText>
					{list<{ heading: string; body: string }>(f, "sections").map((entry) => (
						<Fragment key={entry.heading}>
							<h2 style={{ margin: "18px 0 0", fontSize: "var(--tw-fs-lg)" }}>{entry.heading}</h2>
							<RichText>{entry.body}</RichText>
						</Fragment>
					))}
				</Section>
			);

		case "contactForm":
			return (
				<Section title={str(f, "title")} sub={str(f, "body")}>
					<ApplyWrapper
						options={{
							package: collections.packageOptions,
							start: [str(f, "nextStart"), "Later"].filter(Boolean),
						}}
						chosenPackage={collections.chosenPackage}
						region={regionName}
					/>
				</Section>
			);

		case "checkinForm":
			return (
				<Section>
					<CheckinWrapper
						note={str(f, "note")}
						sentTitle={str(f, "sentTitle")}
						sentBody={str(f, "sentBody")}
					/>
				</Section>
			);

		default:
			// An unknown section type renders nothing rather than breaking the page.
			return null;
	}
}

export default function SiteRenderer({
	page,
	plans = [],
	testimonials = [],
	faqs = [],
	ebooks = [],
	packageOptions = [],
	chosenPackage,
	region,
}: IProps) {
	const collections: ISiteCollections = { plans, testimonials, faqs, ebooks, packageOptions, chosenPackage, region };
	const sections = [...page.sections].filter((section) => section.visible).sort((a, b) => a.order - b.order);
	return (
		<>
			{sections.map((section) => (
				<Fragment key={section.id}>{renderSection(section, page, collections)}</Fragment>
			))}
		</>
	);
}
