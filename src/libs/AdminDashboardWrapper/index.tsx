"use client";

import Link from "next/link";
import { FiChevronRight } from "react-icons/fi";
import useSWR from "swr";
import { fetcher } from "@/constants";
import type { TResource } from "@/constants/iam";
import { useAdmin } from "@/libs/adminContext";
import { AdminNotice, PageHeader } from "@/libs/adminUi";
import { JobsStyled, PanelStyled } from "./styled";

interface IInboxRow {
	id: string;
	name: string;
	email: string;
	package?: string;
	status: "New" | "Handled";
	createdAt: string;
}

// The jobs the owner comes here to do, in plain words.
const JOBS: { href: string; title: string; text: string; resource: TResource }[] = [
	{
		href: "/admin/content",
		title: "Change a page",
		text: "Words, images and videos, and the order of sections.",
		resource: "content",
	},
	{
		href: "/admin/content?page=online-coaching",
		title: "Change coaching prices",
		text: "Your 3, 4 and 6 month packages.",
		resource: "content",
	},
	{
		href: "/admin/content?page=contact",
		title: "Change the start date",
		text: "The next group people can choose when they apply.",
		resource: "content",
	},
	{
		href: "/admin/ebooks",
		title: "Update your ebooks",
		text: "Prices, covers and Payhip links.",
		resource: "ebooks",
	},
	{
		href: "/admin/testimonials",
		title: "Add a testimonial",
		text: "What a client said, for your Results page.",
		resource: "testimonials",
	},
	{ href: "/admin/faq", title: "Answer a question", text: "The questions people keep asking.", resource: "faq" },
];

export default function AdminDashboardWrapper() {
	const { canView } = useAdmin();

	return (
		<>
			<PageHeader title="Dashboard" subtitle="Who has been in touch, and the things you change most." />
			{canView("leads") && (
				<>
					<Waiting
						resource="leads"
						title="New enquiries"
						none="You're all caught up. New applications appear here."
					/>
					<Waiting
						resource="checkins"
						title="New check-ins"
						none="You're all caught up. Clients' Sunday check-ins appear here."
					/>
				</>
			)}
			<JobsStyled>
				{JOBS.filter((job) => canView(job.resource)).map((job) => (
					<Link key={job.title} href={job.href}>
						<span>
							<strong>{job.title}</strong>
							{job.text}
						</span>
						<FiChevronRight aria-hidden="true" />
					</Link>
				))}
			</JobsStyled>
		</>
	);
}

// What people sent that nobody has marked as handled yet.
function Waiting({ resource, title, none }: { resource: "leads" | "checkins"; title: string; none: string }) {
	const { data, error } = useSWR<{ items: IInboxRow[] }>(`/api/admin/${resource}`, fetcher);
	const waiting = data?.items.filter((lead) => lead.status === "New") ?? [];

	return (
		<PanelStyled>
			<header>
				<h2>{title}</h2>
				<Link href={`/admin/${resource}`}>See all</Link>
			</header>
			{error ? (
				<AdminNotice tone="danger">Couldn't load these. Refresh the page to try again.</AdminNotice>
			) : !data ? (
				<p>Loading…</p>
			) : waiting.length === 0 ? (
				<p>{none}</p>
			) : (
				<ul>
					{waiting.slice(0, 5).map((lead) => (
						<li key={lead.id}>
							<Link href={`/admin/${resource}?open=${lead.id}`}>
								<span>
									<strong>{lead.name}</strong>
									{resource === "checkins" ? lead.email : (lead.package ?? "Asked about coaching")}
								</span>
								<time dateTime={lead.createdAt}>
									{new Date(lead.createdAt).toLocaleDateString("en-GB", {
										day: "numeric",
										month: "short",
									})}
								</time>
							</Link>
						</li>
					))}
				</ul>
			)}
			{waiting.length > 5 && <p>And {waiting.length - 5} more.</p>}
		</PanelStyled>
	);
}
