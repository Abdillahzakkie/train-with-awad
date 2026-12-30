import type { ReactNode } from "react";
import { CONTACT_EMAIL } from "@/content/defaults";
import { Footer, Header, type IFooterColumn, type INavItem, SiteShell } from "@/layouts";
import { getSettings, iconMetadata } from "@/server/services/settings";

// The nav set, CTA, and footer columns live here, in the route-group layout, so
// the kit layouts stay content-free. Legal sits in the footer, not the top nav.
const NAV: INavItem[] = [
	{ href: "/", label: "Home" },
	{ href: "/about", label: "About" },
	{ href: "/online-coaching", label: "Online coaching" },
	{ href: "/in-person-coaching", label: "In-person coaching" },
	{ href: "/results", label: "Results" },
	{ href: "/ebooks", label: "Ebooks" },
	{ href: "/faq", label: "FAQ" },
	{ href: "/apply", label: "Apply" },
];

const CTA: INavItem = { href: "/apply", label: "Apply for coaching" };

const FOOTER_COLUMNS: IFooterColumn[] = [
	{
		heading: "Explore",
		links: [
			{ href: "/about", label: "About" },
			{ href: "/online-coaching", label: "Online coaching" },
			{ href: "/in-person-coaching", label: "In-person coaching" },
			{ href: "/results", label: "Results" },
			{ href: "/faq", label: "FAQ" },
		],
	},
	{
		heading: "Start",
		links: [CTA, { href: "/ebooks", label: "Ebooks and free plans" }],
	},
	{
		heading: "Contact",
		links: [
			{ href: `mailto:${CONTACT_EMAIL}`, label: CONTACT_EMAIL },
			{ href: "https://instagram.com/trainwithawad", label: "Instagram" },
			{ href: "https://tiktok.com/@trainwithawad", label: "TikTok" },
			{ href: "https://youtube.com/@trainwithawad", label: "YouTube" },
		],
	},
	{
		heading: "Legal",
		links: [
			{ href: "/privacy", label: "Privacy policy" },
			{ href: "/terms", label: "Coaching terms" },
			{ href: "/in-person-terms", label: "In-person training terms" },
		],
	},
];

export const generateMetadata = iconMetadata;

export default async function SiteLayout({ children }: { children: ReactNode }) {
	const { logoUrl } = await getSettings();
	return (
		<SiteShell
			header={<Header logoUrl={logoUrl} items={NAV} cta={CTA} />}
			footer={
				<Footer
					brand="TrainwithAwad"
					tagline="Fitness coach and personal trainer. Online and in Northampton."
					columns={FOOTER_COLUMNS}
				/>
			}
		>
			{children}
		</SiteShell>
	);
}
