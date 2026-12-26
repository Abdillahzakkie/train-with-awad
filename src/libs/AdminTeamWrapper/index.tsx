"use client";

import { useState } from "react";
import { FiTrash2 } from "react-icons/fi";
import useSWR from "swr";
import { api, fetcher } from "@/constants";
import { useAdmin } from "@/libs/adminContext";
import {
	AdminButton,
	AdminField,
	AdminInput,
	AdminModal,
	AdminNotice,
	AdminSelect,
	AdminToggle,
	PageHeader,
	PairStyled,
	RowsStyled,
} from "@/libs/adminUi";

type TRole = "Owner" | "Editor" | "Viewer";
const ROLES: { value: TRole; label: string }[] = [
	{ value: "Owner", label: "Owner" },
	{ value: "Editor", label: "Editor" },
	{ value: "Viewer", label: "Viewer" },
];
const ROLE_TEXT: Record<TRole, string> = {
	Owner: "Can change everything, including settings and who has access.",
	Editor: "Can change the website and read enquiries. Can't change settings or the team.",
	Viewer: "Can look at everything but change nothing.",
};

// Long and random, from letters that can't be mistaken for one another.
function randomPassword(): string {
	const letters = "abcdefghjkmnpqrstuvwxyz23456789";
	return [...crypto.getRandomValues(new Uint8Array(16))].map((n) => letters[n % letters.length]).join("");
}

interface IMember {
	id: string;
	name: string;
	email: string;
	role: TRole | null;
	status: "active" | "disabled";
	createdAt: string;
}

interface IInvite {
	name: string;
	email: string;
	role: TRole;
	password: string;
}

function errMessage(err: unknown): string {
	const e = err as { response?: { data?: { error?: string } } };
	return e?.response?.data?.error ?? "Something went wrong. Try again.";
}

const BLANK: IInvite = { name: "", email: "", role: "Editor", password: "" };

export default function AdminTeamWrapper() {
	const { data, isLoading, error, mutate } = useSWR<{ items: IMember[] }>("/api/admin/team", fetcher);
	const members = data?.items ?? [];
	const { email: myEmail, canEdit, toast } = useAdmin();
	const editable = canEdit("team");
	const [removing, setRemoving] = useState<IMember | null>(null);
	const [invite, setInvite] = useState<IInvite | null>(null);
	const [inviteError, setInviteError] = useState("");
	const [busy, setBusy] = useState(false);

	// Run a change, show any refusal (such as the last-owner guard), and resync
	// with the server either way.
	const run = async (action: () => Promise<unknown>, done: string) => {
		setBusy(true);
		try {
			await action();
			toast(done);
		} catch (err) {
			toast(errMessage(err), "danger");
		} finally {
			await mutate().catch(() => undefined);
			setBusy(false);
		}
	};

	const addPerson = async () => {
		if (!invite) return;
		if (!invite.email.trim() || !invite.password) {
			setInviteError("Enter their email and a temporary password.");
			return;
		}
		setBusy(true);
		setInviteError("");
		try {
			await api().post("/api/admin/team", invite);
			setInvite(null);
			toast(`${invite.name || invite.email} can sign in now. Send them the temporary password.`);
			await mutate();
		} catch (err) {
			setInviteError(errMessage(err));
		} finally {
			setBusy(false);
		}
	};

	return (
		<>
			<PageHeader
				title="Team & access"
				subtitle="Who can sign in to this admin, and what each person can do."
				action={
					editable && (
						<AdminButton
							variant="primary"
							onClick={() => {
								setInviteError("");
								setInvite(BLANK);
							}}
						>
							Add a person
						</AdminButton>
					)
				}
			/>

			{error ? (
				<AdminNotice tone="danger">Couldn't load your team. Refresh the page to try again.</AdminNotice>
			) : isLoading ? (
				<AdminNotice tone="info">Loading your team…</AdminNotice>
			) : (
				<RowsStyled>
					{members.map((member) => {
						const active = member.status === "active";
						return (
							<li key={member.id}>
								<div className="main">
									<span className="title">
										{member.name}
										{member.email === myEmail && " (you)"}
									</span>
									<span className="meta">
										{member.email}
										<br />
										{member.role
											? ROLE_TEXT[member.role]
											: "No role yet, so they can't open anything."}
									</span>
								</div>
								<div className="controls">
									<div className="state">
										<AdminToggle
											checked={active}
											label={active ? "Can sign in" : "Blocked"}
											ariaLabel={`Let ${member.name} sign in`}
											disabled={!editable || busy}
											onChange={(next) =>
												run(
													() =>
														api().patch(`/api/admin/team/${member.id}`, {
															status: next ? "active" : "disabled",
														}),
													next
														? `${member.name} can sign in again.`
														: `${member.name} can no longer sign in.`,
												)
											}
										/>
									</div>
									<div className="role">
										<AdminSelect
											ariaLabel={`Role for ${member.name}`}
											value={member.role ?? ""}
											disabled={!editable || busy}
											options={ROLES}
											placeholder="Choose a role"
											onChange={(role) =>
												run(
													() => api().patch(`/api/admin/team/${member.id}`, { role }),
													`${member.name} is now ${role === "Viewer" ? "a" : "an"} ${role}.`,
												)
											}
										/>
									</div>
									{editable && (
										<AdminButton
											size="icon"
											aria-label={`Remove ${member.name}`}
											title="Remove"
											onClick={() => setRemoving(member)}
										>
											<FiTrash2 aria-hidden="true" />
										</AdminButton>
									)}
								</div>
							</li>
						);
					})}
				</RowsStyled>
			)}

			<AdminModal
				open={invite !== null}
				title="Add a person"
				confirmLabel="Add them"
				onConfirm={addPerson}
				onCancel={() => setInvite(null)}
				busy={busy}
				dirty={JSON.stringify(invite) !== JSON.stringify(BLANK)}
				error={inviteError}
			>
				{invite && (
					<div className="fields">
						<PairStyled>
							<AdminField label="Name" htmlFor="tm-name">
								<AdminInput
									id="tm-name"
									value={invite.name}
									onChange={(e) => setInvite({ ...invite, name: e.target.value })}
								/>
							</AdminField>
							<AdminField label="Email" htmlFor="tm-email" required>
								<AdminInput
									id="tm-email"
									type="email"
									autoComplete="off"
									value={invite.email}
									onChange={(e) => setInvite({ ...invite, email: e.target.value })}
								/>
							</AdminField>
						</PairStyled>
						<AdminField label="Role" htmlFor="tm-role" hint={ROLE_TEXT[invite.role]}>
							<AdminSelect
								id="tm-role"
								value={invite.role}
								options={ROLES}
								onChange={(role) => setInvite({ ...invite, role: role as TRole })}
							/>
						</AdminField>
						<AdminField
							label="Temporary password"
							htmlFor="tm-pass"
							required
							hint="No email is sent, so pass this on to them yourself. Copy it before you add them: it isn't shown again."
						>
							<AdminInput
								id="tm-pass"
								autoComplete="off"
								value={invite.password}
								onChange={(e) => setInvite({ ...invite, password: e.target.value })}
							/>
							<div>
								<AdminButton onClick={() => setInvite({ ...invite, password: randomPassword() })}>
									Make one for me
								</AdminButton>
							</div>
						</AdminField>
					</div>
				)}
			</AdminModal>

			<AdminModal
				open={removing !== null}
				small
				title={`Remove ${removing?.name}?`}
				confirmLabel="Remove"
				cancelLabel="Keep them"
				danger
				onConfirm={() => {
					if (!removing) return;
					// Close first: a refusal shows as a message on the page behind.
					setRemoving(null);
					run(() => api().delete(`/api/admin/team/${removing.id}`), `${removing.name} was removed.`);
				}}
				onCancel={() => setRemoving(null)}
				busy={busy}
			>
				<p>They lose access straight away. You can add them again later.</p>
			</AdminModal>
		</>
	);
}
