"use client";

import { useState } from "react";
import { FiMail, FiMessageCircle, FiTrash2 } from "react-icons/fi";
import { useSWRConfig } from "swr";
import { api } from "@/constants";
import { APPLICATION_STEPS, plainLabel } from "@/content/application";
import { DEFAULT_REGION } from "@/content/zones";
import { useAdminCollection } from "@/libs/adminCollection";
import { useAdmin } from "@/libs/adminContext";
import {
	AdminBadge,
	AdminButton,
	AdminEmpty,
	AdminInput,
	AdminModal,
	AdminNotice,
	AdminTabs,
	PageHeader,
	RowsStyled,
} from "@/libs/adminUi";
import { AnswersStyled, ContactStyled, FilterStyled } from "./styled";
import { whatsappLink } from "./whatsapp";

type TLeadStatus = "New" | "Handled";
type TFilter = TLeadStatus | "All";

interface ILead {
	id: string;
	name: string;
	email: string;
	phone?: string;
	// Set on enquiries from the older contact form; an application has a package
	// and answers.
	mode?: "online" | "in-person";
	goal?: string;
	package?: string;
	region?: string;
	answers?: Record<string, unknown>;
	source?: string;
	status: TLeadStatus;
	createdAt: string;
}

const MODE_LABEL: Record<NonNullable<ILead["mode"]>, string> = {
	online: "Online coaching",
	"in-person": "In-person coaching",
};

const wants = (lead: ILead) => lead.package ?? (lead.mode ? MODE_LABEL[lead.mode] : "Not given");

function answerText(value: unknown): string {
	if (value === true) return "Agreed";
	if (Array.isArray(value)) return value.join(", ") || "Not given";
	return value === undefined || value === "" ? "Not given" : String(value);
}

function formatWhen(iso: string) {
	return new Date(iso).toLocaleString("en-GB", {
		day: "numeric",
		month: "short",
		year: "numeric",
		hour: "2-digit",
		minute: "2-digit",
	});
}

// `openId` opens one enquiry straight away, from a link on the dashboard.
export default function AdminLeadsWrapper({ openId }: { openId?: string }) {
	const { items, isLoading, error, mutate, remove } = useAdminCollection<ILead>("leads");
	const { mutate: refresh } = useSWRConfig();
	const { canEdit, toast } = useAdmin();
	const editable = canEdit("leads");
	const [filter, setFilter] = useState<TFilter>(openId ? "All" : "New");
	const [search, setSearch] = useState("");
	const [viewingId, setViewingId] = useState(openId ?? null);
	const [deleting, setDeleting] = useState<ILead | null>(null);
	const [busy, setBusy] = useState(false);

	const viewing = items.find((lead) => lead.id === viewingId);
	const wanted = search.trim().toLowerCase();
	const found = items.filter((lead) => `${lead.name} ${lead.email}`.toLowerCase().includes(wanted));
	const shown = found.filter((lead) => filter === "All" || lead.status === filter);
	const count = (status: TLeadStatus) => found.filter((lead) => lead.status === status).length;

	const act = async (action: () => Promise<void>, done: string) => {
		setBusy(true);
		try {
			await action();
			// The menu shows how many are new.
			await refresh("/api/admin/overview");
			toast(done);
		} catch {
			toast("That didn't work. Check your connection and try again.", "danger");
		} finally {
			setBusy(false);
		}
	};

	const toggleStatus = (lead: ILead) => {
		const status: TLeadStatus = lead.status === "New" ? "Handled" : "New";
		// Close first: a failure shows as a message on the page behind.
		setViewingId(null);
		act(
			async () => {
				await api().patch(`/api/admin/leads/${lead.id}`, { status });
				await mutate();
			},
			status === "New" ? `${lead.name} is back in New.` : `${lead.name} is marked as handled.`,
		);
	};

	return (
		<>
			<PageHeader title="Enquiries" subtitle="People who applied for coaching, newest first." />

			{items.length > 0 && (
				<FilterStyled>
					<AdminTabs<TFilter>
						label="Which enquiries to show"
						value={filter}
						onChange={setFilter}
						options={[
							{ value: "New", label: "New", count: count("New") },
							{ value: "Handled", label: "Handled", count: count("Handled") },
							{ value: "All", label: "All", count: found.length },
						]}
					/>
					<AdminInput
						type="search"
						aria-label="Search by name or email"
						placeholder="Search by name or email"
						value={search}
						onChange={(e) => setSearch(e.target.value)}
					/>
				</FilterStyled>
			)}

			{error ? (
				<AdminNotice tone="danger">Couldn't load your enquiries. Refresh the page to try again.</AdminNotice>
			) : isLoading ? (
				<AdminNotice tone="info">Loading enquiries…</AdminNotice>
			) : items.length === 0 ? (
				<AdminEmpty
					title="No enquiries yet"
					description="When someone sends the application form, their answers appear here."
				/>
			) : shown.length === 0 ? (
				<AdminEmpty
					title={
						wanted ? "No one matches that search" : filter === "New" ? "You're all caught up" : "None yet"
					}
					description={
						wanted ? "Check the spelling, or look under All." : "Look under All to see every enquiry."
					}
				>
					{filter !== "All" && <AdminButton onClick={() => setFilter("All")}>Show all</AdminButton>}
				</AdminEmpty>
			) : (
				<RowsStyled>
					{shown.map((lead) => (
						<li key={lead.id}>
							<button type="button" className="main" onClick={() => setViewingId(lead.id)}>
								<span className="title">{lead.name}</span>
								<span className="meta">
									{wants(lead)} · {formatWhen(lead.createdAt)}
								</span>
							</button>
							<div className="controls">
								{filter === "All" && (
									<AdminBadge tone={lead.status === "New" ? "warn" : "ok"}>{lead.status}</AdminBadge>
								)}
								<AdminButton
									aria-label={`Read ${lead.name}'s answers`}
									onClick={() => setViewingId(lead.id)}
								>
									Read
								</AdminButton>
								{editable && (
									<>
										<AdminButton
											disabled={busy}
											aria-label={
												lead.status === "New"
													? `Mark ${lead.name} as handled`
													: `Move ${lead.name} back to New`
											}
											onClick={() => toggleStatus(lead)}
										>
											{lead.status === "New" ? "Mark handled" : "Back to New"}
										</AdminButton>
										<AdminButton
											size="icon"
											aria-label={`Delete ${lead.name}'s enquiry`}
											title="Delete"
											onClick={() => setDeleting(lead)}
										>
											<FiTrash2 aria-hidden="true" />
										</AdminButton>
									</>
								)}
							</div>
						</li>
					))}
				</RowsStyled>
			)}

			<AdminModal
				open={viewing !== undefined}
				title={viewing?.name}
				confirmLabel={viewing?.status === "New" ? "Mark as handled" : "Move back to New"}
				cancelLabel="Close"
				readOnly={!editable}
				onConfirm={() => viewing && toggleStatus(viewing)}
				onCancel={() => setViewingId(null)}
				busy={busy}
			>
				{viewing && <LeadDetail lead={viewing} />}
			</AdminModal>

			<AdminModal
				open={deleting !== null}
				small
				title="Delete this enquiry?"
				confirmLabel="Delete"
				cancelLabel="Keep it"
				danger
				onConfirm={() => {
					if (!deleting) return;
					setDeleting(null);
					act(() => remove(deleting.id), "Deleted.");
				}}
				onCancel={() => setDeleting(null)}
				busy={busy}
			>
				<p>Everything {deleting?.name} sent, health answers included, will be removed. You can't undo this.</p>
			</AdminModal>
		</>
	);
}

function LeadDetail({ lead }: { lead: ILead }) {
	const whatsapp = whatsappLink(lead.phone);
	const summary: [string, string][] = [
		["Wants", wants(lead)],
		...(lead.region
			? ([["Prices they saw", lead.region === DEFAULT_REGION ? "Your main prices" : lead.region]] as [
					string,
					string,
				][])
			: []),
		["Sent", formatWhen(lead.createdAt)],
		...(lead.source ? ([["From page", lead.source]] as [string, string][]) : []),
	];
	const groups = lead.answers
		? APPLICATION_STEPS.map((step) => ({
				title: step.title,
				rows: step.questions.map((question): [string, string] => [
					plainLabel(question.label),
					answerText(lead.answers?.[question.name]),
				]),
			}))
		: [
				{
					title: "Their message",
					rows: [
						["Email", lead.email],
						["Phone", lead.phone || "Not given"],
						["Goal", lead.goal || "Not given"],
					] as [string, string][],
				},
			];

	return (
		<>
			<ContactStyled>
				<AdminButton as="a" href={`mailto:${lead.email}`}>
					<FiMail aria-hidden="true" />
					Email
				</AdminButton>
				{whatsapp && (
					<AdminButton as="a" href={whatsapp} target="_blank" rel="noopener noreferrer">
						<FiMessageCircle aria-hidden="true" />
						WhatsApp
					</AdminButton>
				)}
			</ContactStyled>
			{[{ title: "Summary", rows: summary }, ...groups].map((group) => (
				<AnswersStyled key={group.title}>
					<h3>{group.title}</h3>
					<dl>
						{group.rows.map(([label, value]) => (
							<div key={label}>
								<dt>{label}</dt>
								<dd data-empty={value === "Not given"}>{value}</dd>
							</div>
						))}
					</dl>
				</AnswersStyled>
			))}
		</>
	);
}
