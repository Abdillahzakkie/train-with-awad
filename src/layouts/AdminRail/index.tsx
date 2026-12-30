"use client";

import Link from "next/link";
import { Fragment, type ReactNode, useEffect, useState } from "react";
import {
	FiBook,
	FiCheckSquare,
	FiClipboard,
	FiExternalLink,
	FiFileText,
	FiGlobe,
	FiHelpCircle,
	FiHome,
	FiImage,
	FiInbox,
	FiLogOut,
	FiMenu,
	FiSettings,
	FiStar,
	FiUsers,
	FiX,
} from "react-icons/fi";
import useSWR from "swr";
import BrandLogo from "@/components/BrandLogo";
import { fetcher } from "@/constants";
import { can, type TPermissions, type TResource } from "@/constants/iam";
import { RailStyled, ScrimStyled, TopBarStyled } from "./styled";

export interface IAdminNavItem {
	href: string;
	label: string;
	icon?: ReactNode;
	// Unset for a section everyone may open.
	resource?: TResource;
	// Starts a new group, under this heading.
	group?: string;
}

// Friendly, plain-language labels and icons for every admin section. The admin
// layout passes these to AdminRail; kept here so the rail owns no copy of its
// own and the layout has one source to build from.
export const ADMIN_SECTIONS: IAdminNavItem[] = [
	{ href: "/admin", label: "Dashboard", icon: <FiHome />, resource: "content" },
	{ href: "/admin/leads", label: "Enquiries", icon: <FiInbox />, resource: "leads" },
	{ href: "/admin/checkins", label: "Check-ins", icon: <FiCheckSquare />, resource: "leads" },
	{ href: "/admin/content", label: "Pages", icon: <FiFileText />, resource: "content", group: "Your website" },
	{ href: "/admin/ebooks", label: "Ebooks", icon: <FiBook />, resource: "ebooks" },
	{ href: "/admin/testimonials", label: "Testimonials", icon: <FiStar />, resource: "testimonials" },
	{ href: "/admin/faq", label: "FAQ", icon: <FiHelpCircle />, resource: "faq" },
	{ href: "/admin/media", label: "Media", icon: <FiImage />, resource: "media" },
	{ href: "/admin/plans", label: "Coaching plans", icon: <FiClipboard />, resource: "plans", group: "Coaching" },
	{ href: "/admin/zones", label: "Pricing zones", icon: <FiGlobe />, resource: "plans" },
	{ href: "/admin/settings", label: "Settings", icon: <FiSettings />, group: "Admin" },
	{ href: "/admin/team", label: "Team & access", icon: <FiUsers />, resource: "team" },
];

function initials(name: string, email: string) {
	const source = name || email;
	return (
		source
			.split(/[\s@.]+/)
			.map((part) => part[0])
			.filter(Boolean)
			.slice(0, 2)
			.join("")
			.toUpperCase() || "ME"
	);
}

interface IAdminRailProps {
	items: IAdminNavItem[];
	activeHref: string;
	user: { name: string; email: string };
	perms: TPermissions;
	logoUrl: string;
	// Defaults to a logout request plus a hard redirect; the layout may override.
	onSignOut?: () => void;
}

export default function AdminRail({ items, activeHref, user, perms, logoUrl, onSignOut }: IAdminRailProps) {
	// Hide any section the signed-in person cannot read. The server enforces
	// access regardless; this keeps the rail honest about what they can open.
	const visible = items.filter((item) => !item.resource || can(perms, item.resource, "read"));
	const { data } = useSWR<{ counts: { newLeads: number; newCheckins: number } }>("/api/admin/overview", fetcher);
	const unread: Record<string, number | undefined> = {
		"/admin/leads": data?.counts.newLeads,
		"/admin/checkins": data?.counts.newCheckins,
	};

	// On a phone the rail is a drawer. Close it whenever the route changes, so
	// tapping a section navigates and dismisses the menu in one go.
	const [open, setOpen] = useState(false);
	useEffect(() => {
		setOpen(false);
	}, [activeHref]);

	const signOut =
		onSignOut ??
		(async () => {
			await fetch("/api/auth/logout", { method: "POST" });
			// Hard reload so no cached admin state survives the sign-out.
			window.location.href = "/signin";
		});

	return (
		<>
			<TopBarStyled>
				<span className="brand">
					<BrandLogo src={logoUrl} height={28} />
				</span>
				<button
					type="button"
					className="menu"
					aria-label="Open menu"
					aria-expanded={open}
					onClick={() => setOpen(true)}
				>
					<FiMenu aria-hidden="true" />
				</button>
			</TopBarStyled>

			<ScrimStyled data-open={open} aria-hidden="true" onClick={() => setOpen(false)} />

			<RailStyled aria-label="Admin sections" data-open={open}>
				<div className="brand">
					<BrandLogo src={logoUrl} height={28} />
					<button type="button" className="close" aria-label="Close menu" onClick={() => setOpen(false)}>
						<FiX aria-hidden="true" />
					</button>
				</div>

				{visible.map((item) => {
					const on =
						activeHref === item.href || (item.href !== "/admin" && activeHref.startsWith(`${item.href}/`));
					return (
						<Fragment key={item.href}>
							{item.group && <span className="group">{item.group}</span>}
							<Link
								href={item.href}
								className="rentry"
								data-on={on}
								aria-current={on ? "page" : undefined}
							>
								<span className="ic" aria-hidden="true">
									{item.icon}
								</span>
								<span className="label">{item.label}</span>
								{Boolean(unread[item.href]) && (
									<span className="count">
										{unread[item.href]}
										<span className="sr"> new</span>
									</span>
								)}
							</Link>
						</Fragment>
					);
				})}

				<div className="spacer" />

				<a className="rentry" href="/" target="_blank" rel="noopener">
					<span className="ic" aria-hidden="true">
						<FiExternalLink />
					</span>
					<span className="label">View your site</span>
				</a>
				<div className="ruser">
					<span className="av" aria-hidden="true">
						{initials(user.name, user.email)}
					</span>
					<span className="who">
						<span className="name">{user.name || user.email}</span>
						{user.name && <span className="email">{user.email}</span>}
					</span>
				</div>
				<button type="button" className="signout" onClick={signOut}>
					<span className="ic" aria-hidden="true">
						<FiLogOut />
					</span>
					<span className="label">Sign out</span>
				</button>
			</RailStyled>
		</>
	);
}
