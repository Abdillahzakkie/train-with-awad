"use client";

import { useState } from "react";
import { FiMail, FiMessageCircle, FiTrash2 } from "react-icons/fi";
import useSWR, { useSWRConfig } from "swr";
import { api, fetcher } from "@/constants";
import { type IApplicationStep, plainLabel } from "@/content/application";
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

type TInboxStatus = "New" | "Handled";
type TFilter = TInboxStatus | "All";

export interface IInboxItem {
	id: string;
	name: string;
	email: string;
	phone?: string;
	status: TInboxStatus;
	createdAt: string;
}

export interface IAnswerGroup {
	title: string;
	rows: [string, string][];
}

function answerText(value: unknown): string {
	if (value === true) return "Agreed";
	if (Array.isArray(value)) return value.join(", ") || "Not given";
	return value === undefined || value === "" ? "Not given" : String(value);
}

/** Every question of a form with this person's answer, for the read view. */
export function answerGroups(steps: IApplicationStep[], answers: Record<string, unknown>): IAnswerGroup[] {
	return steps.map((step) => ({
		title: step.title,
		rows: step.questions.map((question) => [plainLabel(question.label), answerText(answers[question.name])]),
	}));
}

export function formatWhen(iso: string) {
	return new Date(iso).toLocaleString("en-GB", {
		day: "numeric",
		month: "short",
		year: "numeric",
		hour: "2-digit",
		minute: "2-digit",
	});
}

interface IProps<T extends IInboxItem> {
	// The /api/admin/<resource> list. The "leads" permission covers every inbox.
	resource: string;
	title: string;
	subtitle: string;
	// One of these in plain words, for example "enquiry".
	noun: string;
	emptyTitle: string;
	emptyText: string;
	meta: (item: T) => string;
	groups: (item: T) => IAnswerGroup[];
	// Opens one straight away, from a link on the dashboard.
	openId?: string;
}

// What people sent in: filter, search, read, mark as handled, and delete. Used
// for applications and for client check-ins.
export default function AdminInbox<T extends IInboxItem>({
	resource,
	title,
	subtitle,
	noun,
	emptyTitle,
	emptyText,
	meta,
	groups,
	openId,
}: IProps<T>) {
	const { items, isLoading, error, mutate, remove } = useAdminCollection<T>(resource);
	const { mutate: refresh } = useSWRConfig();
	const { canEdit, toast } = useAdmin();
	const editable = canEdit("leads");
	const [filter, setFilter] = useState<TFilter>(openId ? "All" : "New");
	const [search, setSearch] = useState("");
	const [viewingId, setViewingId] = useState(openId ?? null);
	const [deleting, setDeleting] = useState<T | null>(null);
	const [busy, setBusy] = useState(false);

	const viewing = items.find((lead) => lead.id === viewingId);
	// The list has no answers; they load when someone opens one.
	const { data: full, error: fullError } = useSWR<{ item: T }>(
		viewingId ? `/api/admin/${resource}/${viewingId}` : null,
		fetcher,
	);
	const wanted = search.trim().toLowerCase();
	const found = items.filter((lead) => `${lead.name} ${lead.email}`.toLowerCase().includes(wanted));
	const shown = found.filter((lead) => filter === "All" || lead.status === filter);
	const count = (status: TInboxStatus) => found.filter((lead) => lead.status === status).length;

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

	const toggleStatus = (lead: T) => {
		const status: TInboxStatus = lead.status === "New" ? "Handled" : "New";
		// Close first: a failure shows as a message on the page behind.
		setViewingId(null);
		act(
			async () => {
				await api().patch(`/api/admin/${resource}/${lead.id}`, { status });
				await mutate();
			},
			status === "New" ? `${lead.name} is back in New.` : `${lead.name} is marked as handled.`,
		);
	};

	return (
		<>
			<PageHeader title={title} subtitle={subtitle} />

			{items.length > 0 && (
				<FilterStyled>
					<AdminTabs<TFilter>
						label="What to show"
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
				<AdminNotice tone="danger">Couldn't load this list. Refresh the page to try again.</AdminNotice>
			) : isLoading ? (
				<AdminNotice tone="info">Loading…</AdminNotice>
			) : items.length === 0 ? (
				<AdminEmpty title={emptyTitle} description={emptyText} />
			) : shown.length === 0 ? (
				<AdminEmpty
					title={
						wanted ? "No one matches that search" : filter === "New" ? "You're all caught up" : "None yet"
					}
					description={
						wanted ? "Check the spelling, or look under All." : "Look under All to see everything."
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
									{meta(lead)} · {formatWhen(lead.createdAt)}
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
											aria-label={`Delete ${lead.name}'s ${noun}`}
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
				{fullError ? (
					<AdminNotice tone="danger">Couldn't load the answers. Close this and try again.</AdminNotice>
				) : full ? (
					<Detail item={full.item} groups={groups(full.item)} />
				) : (
					<p>Loading…</p>
				)}
			</AdminModal>

			<AdminModal
				open={deleting !== null}
				small
				title={`Delete this ${noun}?`}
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

function Detail({ item, groups }: { item: IInboxItem; groups: IAnswerGroup[] }) {
	const whatsapp = whatsappLink(item.phone);
	return (
		<>
			<ContactStyled>
				<AdminButton as="a" href={`mailto:${item.email}`}>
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
			{groups.map((group) => (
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
