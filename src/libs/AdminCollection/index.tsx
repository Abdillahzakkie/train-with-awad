"use client";

import { isAxiosError } from "axios";
import Link from "next/link";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { FiArrowDown, FiArrowUp, FiTrash2 } from "react-icons/fi";
import type { TResource } from "@/constants/iam";
import { reorderedIds, useAdminCollection } from "@/libs/adminCollection";
import { useAdmin } from "@/libs/adminContext";
import { AdminButton, AdminEmpty, AdminModal, AdminNotice, AdminToggle, PageHeader, RowsStyled } from "@/libs/adminUi";

export type TStatus = "Published" | "Draft";

interface IRecord {
	id: string;
	status: TStatus;
	order: number;
}

// Messages by field name, shown beside the field.
export type TErrors = Record<string, string>;

export interface IFormProps<F> {
	form: F;
	set: (patch: Partial<F>) => void;
	errors: TErrors;
	editingId: string | null;
}

interface IProps<T extends IRecord, F extends { status: TStatus }> {
	// The /api/admin/<resource> collection, and the permission that covers it.
	resource: string;
	permission: TResource;
	title: string;
	subtitle: ReactNode;
	// One record in plain words, for example "ebook".
	noun: string;
	emptyText: string;
	blank: F;
	toForm: (item: T) => F;
	toPayload: (form: F) => Record<string, unknown>;
	validate: (form: F, others: T[]) => TErrors;
	row: (item: T) => { title: string; meta?: ReactNode; thumb?: ReactNode };
	children: (props: IFormProps<F>) => ReactNode;
	deleteText: string;
	fixedOrder?: boolean;
	// The page whose section for this list is switched off, so nothing here shows.
	hiddenOn?: { slug: string; name: string };
}

// The one screen behind every list the owner manages: see the records, show or
// hide one, reorder, add, edit, and delete. Each page supplies its own fields.
export default function AdminCollection<T extends IRecord, F extends { status: TStatus }>({
	resource,
	permission,
	title,
	subtitle,
	noun,
	emptyText,
	blank,
	toForm,
	toPayload,
	validate,
	row,
	children,
	deleteText,
	fixedOrder,
	hiddenOn,
}: IProps<T, F>) {
	const { canEdit, toast } = useAdmin();
	const editable = canEdit(permission);
	const { items, isLoading, error: loadError, create, update, remove, reorder } = useAdminCollection<T>(resource);

	const [form, setForm] = useState<F | null>(null);
	const [opened, setOpened] = useState<F | null>(null);
	const [editingId, setEditingId] = useState<string | null>(null);
	const [deleting, setDeleting] = useState<T | null>(null);
	const [errors, setErrors] = useState<TErrors>({});
	const [saveError, setSaveError] = useState("");
	const [busy, setBusy] = useState(false);
	const formRef = useRef<HTMLDivElement>(null);

	// Bring the first problem into view; in a long form it can be off screen.
	useEffect(() => {
		if (Object.keys(errors).length) formRef.current?.querySelector(".err")?.scrollIntoView({ block: "center" });
	}, [errors]);

	const openForm = (item?: T, found: TErrors = {}) => {
		const next = item ? toForm(item) : blank;
		setEditingId(item?.id ?? null);
		setForm(next);
		setOpened(next);
		setErrors(found);
		setSaveError("");
	};

	const set = (patch: Partial<F>) => {
		setForm((prev) => prev && { ...prev, ...patch });
		// A corrected field drops its message; the rest stay.
		setErrors((prev) => Object.fromEntries(Object.entries(prev).filter(([key]) => !(key in patch))));
	};

	const save = async () => {
		if (!form) return;
		const found = validate(
			form,
			items.filter((item) => item.id !== editingId),
		);
		setErrors(found);
		if (Object.keys(found).length) return;
		setBusy(true);
		setSaveError("");
		try {
			if (editingId) await update(editingId, toPayload(form));
			// Last in the list, not first: the order is the one visitors see.
			else await create({ ...toPayload(form), order: Math.max(-1, ...items.map((item) => item.order)) + 1 });
			setForm(null);
			toast(form.status === "Published" ? "Saved. It's live on the site." : "Saved, and hidden from the site.");
		} catch (e) {
			// The server says what it refused.
			const reason = isAxiosError(e) ? e.response?.data?.error : "";
			setSaveError(reason || "That didn't save. Check your connection and try again.");
		} finally {
			setBusy(false);
		}
	};

	// The quick actions on a row, one at a time so two clicks can't cross.
	const act = async (action: () => Promise<void>, done?: string) => {
		setBusy(true);
		try {
			await action();
			if (done) toast(done);
		} catch {
			toast("That didn't work. Check your connection and try again.", "danger");
		} finally {
			setBusy(false);
		}
	};

	const show = (item: T, on: boolean) => {
		// Showing a record that is not ready opens it at what is missing.
		const found = on
			? validate(
					{ ...toForm(item), status: "Published" },
					items.filter((other) => other.id !== item.id),
				)
			: {};
		if (Object.keys(found).length) {
			openForm(item, found);
			return;
		}
		act(
			() => update(item.id, { status: on ? "Published" : "Draft" }),
			`“${row(item).title}” is ${on ? "now on" : "hidden from"} the site.`,
		);
	};

	const add = (
		<AdminButton variant="primary" onClick={() => openForm()}>
			Add {noun}
		</AdminButton>
	);

	return (
		<>
			<PageHeader title={title} subtitle={subtitle} action={editable && items.length > 0 && add} />

			{hiddenOn && (
				<AdminNotice tone="warn">
					Visitors can't see this list: its section is hidden on the {hiddenOn.name} page.{" "}
					<Link href={`/admin/content?page=${hiddenOn.slug}`}>Show it in Pages</Link>
				</AdminNotice>
			)}

			{loadError ? (
				<AdminNotice tone="danger">Couldn't load this list. Refresh the page to try again.</AdminNotice>
			) : isLoading ? (
				<AdminNotice tone="info">Loading…</AdminNotice>
			) : items.length === 0 ? (
				<AdminEmpty title="Nothing here yet" description={emptyText}>
					{editable && add}
				</AdminEmpty>
			) : (
				<RowsStyled>
					{items.map((item, i) => {
						const { title: name, meta, thumb } = row(item);
						const on = item.status === "Published";
						const text = (
							<>
								<span className="title">{name}</span>
								{meta && <span className="meta">{meta}</span>}
							</>
						);
						return (
							<li key={item.id}>
								{thumb && <span className="thumb">{thumb}</span>}
								{editable ? (
									<button type="button" className="main" onClick={() => openForm(item)}>
										{text}
									</button>
								) : (
									<div className="main">{text}</div>
								)}
								<div className="controls">
									<div className="state">
										<AdminToggle
											checked={on}
											label={on ? "On the site" : "Hidden"}
											ariaLabel={`Show “${name}” on the site`}
											disabled={!editable || busy}
											onChange={(next) => show(item, next)}
										/>
									</div>
									{editable && !fixedOrder && (
										<>
											<AdminButton
												size="icon"
												aria-label={`Move “${name}” up`}
												title="Move up"
												disabled={busy || i === 0}
												onClick={() => act(() => reorder(reorderedIds(items, i, -1)))}
											>
												<FiArrowUp aria-hidden="true" />
											</AdminButton>
											<AdminButton
												size="icon"
												aria-label={`Move “${name}” down`}
												title="Move down"
												disabled={busy || i === items.length - 1}
												onClick={() => act(() => reorder(reorderedIds(items, i, 1)))}
											>
												<FiArrowDown aria-hidden="true" />
											</AdminButton>
										</>
									)}
									{editable && (
										<>
											<AdminButton aria-label={`Edit “${name}”`} onClick={() => openForm(item)}>
												Edit
											</AdminButton>
											<AdminButton
												size="icon"
												aria-label={`Delete “${name}”`}
												title="Delete"
												onClick={() => setDeleting(item)}
											>
												<FiTrash2 aria-hidden="true" />
											</AdminButton>
										</>
									)}
								</div>
							</li>
						);
					})}
				</RowsStyled>
			)}

			<AdminModal
				open={form !== null}
				title={`${editingId ? "Edit" : "Add"} ${noun}`}
				confirmLabel="Save"
				onConfirm={save}
				onCancel={() => setForm(null)}
				busy={busy}
				dirty={JSON.stringify(form) !== JSON.stringify(opened)}
				error={
					saveError || (Object.keys(errors).length > 0 ? "Fix the fields marked above, then save again." : "")
				}
			>
				{form && (
					<div ref={formRef} className="fields">
						{children({ form, set, errors, editingId })}
						<AdminToggle
							checked={form.status === "Published"}
							label="Show on the site"
							onChange={(next) => set({ status: next ? "Published" : "Draft" } as Partial<F>)}
						/>
					</div>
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
					// Close first: a failure shows as a message on the page behind.
					setDeleting(null);
					act(() => remove(deleting.id), "Deleted.");
				}}
				onCancel={() => setDeleting(null)}
				busy={busy}
			>
				{deleting && (
					<p>
						“{row(deleting).title}” {deleteText} You can't undo this. To take it off the site for now, hide
						it instead.
					</p>
				)}
			</AdminModal>
		</>
	);
}
