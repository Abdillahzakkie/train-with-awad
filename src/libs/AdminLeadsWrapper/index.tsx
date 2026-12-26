"use client";

import { useState } from "react";
import { api } from "@/constants";
import { APPLICATION_STEPS, plainLabel } from "@/content/application";
import { DEFAULT_REGION } from "@/content/zones";
import { useAdminCollection } from "@/libs/adminCollection";
import {
	AdminBadge,
	AdminButton,
	AdminEmpty,
	AdminModal,
	AdminNotice,
	AdminTable,
	PageHeader,
	type TTone,
} from "@/libs/adminUi";

type TLeadStatus = "New" | "Handled";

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

const statusTone = (status: TLeadStatus): TTone => (status === "New" ? "warn" : "ok");

function formatWhen(iso: string) {
	return new Date(iso).toLocaleString("en-GB", {
		day: "numeric",
		month: "short",
		year: "numeric",
		hour: "2-digit",
		minute: "2-digit",
	});
}

export default function AdminLeadsWrapper() {
	const { items, isLoading, mutate, remove } = useAdminCollection<ILead>("leads");
	const [viewing, setViewing] = useState<ILead | null>(null);
	const [deleting, setDeleting] = useState<ILead | null>(null);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");

	const toggleStatus = async (lead: ILead) => {
		const next: TLeadStatus = lead.status === "New" ? "Handled" : "New";
		setBusy(true);
		try {
			await api().patch(`/api/admin/leads/${lead.id}`, { status: next });
			await mutate();
			setViewing({ ...lead, status: next });
		} finally {
			setBusy(false);
		}
	};

	const confirmDelete = async () => {
		if (!deleting) return;
		setBusy(true);
		setError("");
		try {
			await remove(deleting.id);
		} catch {
			setError("Couldn't delete that enquiry. Try again.");
		} finally {
			setDeleting(null);
			setBusy(false);
		}
	};

	return (
		<>
			<PageHeader title="Enquiries" subtitle="People who applied for coaching, newest first." />

			{error && (
				<AdminNotice tone="danger" onDismiss={() => setError("")}>
					{error}
				</AdminNotice>
			)}

			{isLoading ? (
				<AdminNotice tone="info">Loading enquiries…</AdminNotice>
			) : items.length === 0 ? (
				<AdminEmpty
					title="No enquiries yet"
					description="When someone sends the application form, their answers appear here."
				/>
			) : (
				<AdminTable
					columns={["From", "When", "Wants", "Status", "Actions"]}
					head={
						<tr>
							<th>From</th>
							<th>When</th>
							<th>Wants</th>
							<th>Status</th>
							<th>Actions</th>
						</tr>
					}
				>
					{items.map((lead) => (
						<tr key={lead.id}>
							<td>{lead.name}</td>
							<td>{formatWhen(lead.createdAt)}</td>
							<td>{wants(lead)}</td>
							<td>
								<AdminBadge tone={statusTone(lead.status)}>{lead.status}</AdminBadge>
							</td>
							<td>
								<span className="cell-actions">
									<AdminButton variant="secondary" onClick={() => setViewing(lead)}>
										Open
									</AdminButton>
									<AdminButton variant="secondary" onClick={() => setDeleting(lead)}>
										Delete
									</AdminButton>
								</span>
							</td>
						</tr>
					))}
				</AdminTable>
			)}

			<AdminModal
				open={viewing !== null}
				title={viewing ? `Enquiry from ${viewing.name}` : ""}
				confirmLabel={viewing?.status === "New" ? "Mark as handled" : "Reopen"}
				cancelLabel="Close"
				onConfirm={() => viewing && toggleStatus(viewing)}
				onCancel={() => setViewing(null)}
				busy={busy}
			>
				{viewing && (
					<>
						{viewing.answers ? (
							APPLICATION_STEPS.map((step) => (
								<section key={step.title}>
									<h3>{step.title}</h3>
									{step.questions.map((question) => (
										<p key={question.name} style={{ whiteSpace: "pre-wrap" }}>
											<strong>{plainLabel(question.label)}</strong>
											<br />
											{answerText(viewing.answers?.[question.name])}
										</p>
									))}
								</section>
							))
						) : (
							<>
								<p>
									<strong>Email:</strong> {viewing.email}
								</p>
								<p>
									<strong>Phone:</strong> {viewing.phone || "Not given"}
								</p>
								<p>
									<strong>Wants:</strong> {wants(viewing)}
								</p>
								<p>
									<strong>Goal:</strong> {viewing.goal || "Not given"}
								</p>
							</>
						)}
						{viewing.region && (
							<p>
								<strong>Prices shown:</strong>{" "}
								{viewing.region === DEFAULT_REGION ? "Your main prices" : viewing.region}
							</p>
						)}
						<p>
							<strong>Sent:</strong> {formatWhen(viewing.createdAt)}
						</p>
						{viewing.source && (
							<p>
								<strong>From page:</strong> {viewing.source}
							</p>
						)}
						<p>
							<strong>Status:</strong> {viewing.status}
						</p>
					</>
				)}
			</AdminModal>

			<AdminModal
				open={deleting !== null}
				title="Delete this enquiry?"
				confirmLabel="Delete"
				danger
				onConfirm={confirmDelete}
				onCancel={() => setDeleting(null)}
				busy={busy}
			>
				<p>Everything {deleting?.name} sent, health answers included, will be removed. You can't undo this.</p>
			</AdminModal>
		</>
	);
}
