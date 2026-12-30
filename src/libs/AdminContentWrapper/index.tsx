"use client";

import { isAxiosError } from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ReactNode, useMemo, useState } from "react";
import { FiArrowDown, FiArrowUp, FiChevronRight, FiExternalLink, FiTrash2 } from "react-icons/fi";
import { api } from "@/constants";
import { useAdmin, useUnsavedWarning } from "@/libs/adminContext";
import {
	AdminButton,
	AdminField,
	AdminInput,
	AdminNotice,
	AdminSaveBar,
	AdminSelect,
	AdminTextarea,
	AdminToggle,
	PageHeader,
} from "@/libs/adminUi";
import MediaField from "@/libs/MediaField";
import type { ISitePage, ISiteSection, SiteContentData } from "@/types";
import { EditorStyled, ListStyled, PanelStyled } from "./styled";

interface IProps {
	// The current content, read server-side and passed in so the editor opens
	// filled rather than empty. Saving PUTs the whole edited copy back.
	initial: SiteContentData;
	// Names the copy being edited, so a save can tell if it has changed since.
	initialVersion: string | null;
	// The page to open first, from a link elsewhere in the admin.
	startOn?: string;
}

// Friendly page names for the picker, in the order a person reads the site.
const PAGE_LABELS: Record<string, string> = {
	home: "Home",
	about: "About",
	"online-coaching": "Online coaching",
	"in-person-coaching": "In-person coaching",
	testimonials: "Results",
	ebooks: "Ebooks",
	faq: "FAQ",
	contact: "Apply",
	checkin: "Sunday check-in",
	privacy: "Privacy policy",
	terms: "Coaching terms",
	"in-person-terms": "In-person training terms",
};
const PAGE_ORDER = Object.keys(PAGE_LABELS);

// A plain name for each section type, so a person sees "Intro", not "hero".
const SECTION_NAMES: Record<string, string> = {
	hero: "Intro",
	plans: "Ways to train",
	steps: "How it works",
	ebookTeaser: "Ebook teaser",
	ebookList: "Ebook list",
	packages: "Coaching packages",
	photos: "Images and videos",
	quotes: "Testimonials list",
	faqList: "FAQ list",
	contactForm: "Application form",
	checkinForm: "Check-in form",
	features: "Features",
	stats: "Stats",
	priceCard: "Price card",
	legalBody: "Legal text",
};

// Sections that show a list kept on its own admin page.
const LIST_PAGES: Record<string, { href: string; label: string }> = {
	plans: { href: "/admin/plans", label: "Coaching plans" },
	ebookTeaser: { href: "/admin/ebooks", label: "Ebooks" },
	ebookList: { href: "/admin/ebooks", label: "Ebooks" },
	quotes: { href: "/admin/testimonials", label: "Testimonials" },
	faqList: { href: "/admin/faq", label: "FAQ" },
};

// Where each page lives on the public site, when that is not /<slug>.
const PAGE_PATHS: Record<string, string> = { home: "/", contact: "/apply", testimonials: "/results" };

// Readable labels for the common field keys; anything else is humanised.
const FIELD_LABELS: Record<string, string> = {
	eyebrow: "Small line above the title",
	title: "Title",
	lede: "Opening text",
	sub: "Line under the title",
	body: "Body text",
	ctaLabel: "Button label",
	ctaHref: "Button link",
	priceLabel: "Price",
	updated: "Last updated",
	heading: "Heading",
	value: "Number",
	label: "Label",
	name: "Name",
	items: "Items",
	points: "Points",
	steps: "Steps",
	packages: "Packages",
	sections: "Sections",
	note: "Small text",
	image: "Image or video",
	imageAlt: "Image or video description",
	alt: "Image or video description",
	photos: "Images and videos",
	linkLabel: "Small link text",
	linkHref: "Small link address",
	intro: "Opening text",
	sentTitle: "Title after sending",
	sentBody: "Message after sending",
	nextStart: "Next start date (form answer)",
	price: "Price",
};

const FIELD_HINTS: Record<string, string> = {
	ctaHref: "A page on your site, such as /apply, or a full link.",
	linkHref: "A page on your site, such as /apply, or a full link.",
	nextStart: "People choose this or “Later” when they apply.",
	imageAlt: "Read out to people who can't see it.",
	alt: "Read out to people who can't see it.",
};
// Fields that hold sentences get the tall box from the start, so it never swaps
// under the person typing.
const LONG_FIELDS = ["body", "lede", "intro"];

function humanise(key: string) {
	const words = key.replace(/-/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2");
	return words.charAt(0).toUpperCase() + words.slice(1);
}
function fieldLabel(key: string) {
	return FIELD_LABELS[key] ?? humanise(key);
}
function singular(key: string) {
	if (key === "photos") return "Image or video";
	return fieldLabel(key.endsWith("s") ? key.slice(0, -1) : key);
}
function sectionName(type: string) {
	return SECTION_NAMES[type] ?? humanise(type);
}

type TPath = (string | number)[];
type TItem = Record<string, unknown>;

/** A new list entry with the same fields as `item`, empty but for the button text. */
function blankLike(item: TItem): TItem {
	return Object.fromEntries(
		Object.entries(item).map(([key, value]) => [
			key,
			typeof value === "string" && key !== "ctaLabel" ? "" : structuredClone(value),
		]),
	);
}

export default function AdminContentWrapper({ initial, initialVersion, startOn }: IProps) {
	const router = useRouter();
	const { canEdit, toast } = useAdmin();
	const editable = canEdit("content");
	const [saved, setSaved] = useState(initial);
	const [version, setVersion] = useState(initialVersion);
	const [content, setContent] = useState(initial);
	const [saving, setSaving] = useState(false);
	const [open, setOpen] = useState<Record<string, boolean>>({});

	// Pages in reading order, with any unlisted page appended.
	const slugs = useMemo(() => {
		const known = PAGE_ORDER.filter((s) => s in content.pages);
		const extra = Object.keys(content.pages).filter((s) => !PAGE_ORDER.includes(s));
		return [...known, ...extra];
	}, [content.pages]);
	const [slug, setSlug] = useState(startOn && startOn in initial.pages ? startOn : (slugs[0] ?? ""));

	const changed = useMemo(
		() => slugs.filter((s) => JSON.stringify(content.pages[s]) !== JSON.stringify(saved.pages[s])),
		[slugs, content, saved],
	);
	useUnsavedWarning(changed.length > 0);

	const page = content.pages[slug];

	/** Edit the draft through a mutating updater on a structured clone. */
	function mutate(fn: (draft: SiteContentData) => void) {
		setContent((prev) => {
			const next = structuredClone(prev);
			fn(next);
			return next;
		});
	}

	function mutatePage(fn: (draft: ISitePage) => void) {
		mutate((d) => {
			const draft = d.pages[slug];
			if (draft) fn(draft);
		});
	}

	/** Change the value at `path` inside a section's fields. */
	function edit(sectionId: string, path: TPath, change: (value: unknown) => unknown) {
		mutatePage((d) => {
			const target = d.sections.find((s) => s.id === sectionId);
			if (!target) return;
			// biome-ignore lint/suspicious/noExplicitAny: walking a free-form fields tree by path.
			let node: any = target.fields;
			for (const key of path.slice(0, -1)) node = node[key];
			const last = path[path.length - 1];
			node[last] = change(node[last]);
		});
	}

	/** Move a section up or down by swapping its order with its neighbour's. */
	function moveSection(sectionId: string, dir: -1 | 1) {
		mutatePage((d) => {
			const sorted = [...d.sections].sort((a, b) => a.order - b.order);
			const i = sorted.findIndex((s) => s.id === sectionId);
			const other = sorted[i + dir];
			if (i < 0 || !other) return;
			[sorted[i].order, other.order] = [other.order, sorted[i].order];
		});
	}

	async function save() {
		setSaving(true);
		const sent = content;
		try {
			const { data } = await api().put<{ version: string }>("/api/admin/content", { data: sent, version });
			setVersion(data.version);
			setSaved(sent);
			// Drop the router's cached copy, or coming back here would show the old text.
			router.refresh();
			toast("Saved. Your changes are live on the site.");
		} catch (e) {
			const reason = isAxiosError(e) && e.response?.status === 409 ? e.response.data?.error : "";
			toast(reason || "Your changes didn't save. Check your connection and try again.", "danger");
		} finally {
			setSaving(false);
		}
	}

	function renderList(sectionId: string, path: TPath, items: TItem[]) {
		const key = String(path[path.length - 1]);
		const one = singular(key);
		const change = (fn: (list: TItem[]) => TItem[]) =>
			edit(sectionId, path, (value) => fn([...(value as TItem[])]));
		const swap = (i: number, j: number) =>
			change((list) => {
				[list[i], list[j]] = [list[j], list[i]];
				return list;
			});

		return (
			<ListStyled key={path.join("-")}>
				<legend>{fieldLabel(key)}</legend>
				{items.map((item, i) => {
					const name = `${one} ${i + 1}`;
					return (
						// biome-ignore lint/suspicious/noArrayIndexKey: entries have no id, and every field is controlled.
						<div className="item" key={i}>
							<div className="item-head">
								<span>{name}</span>
								<AdminButton
									size="icon"
									aria-label={`Move ${name} up`}
									title="Move up"
									disabled={i === 0}
									onClick={() => swap(i, i - 1)}
								>
									<FiArrowUp aria-hidden="true" />
								</AdminButton>
								<AdminButton
									size="icon"
									aria-label={`Move ${name} down`}
									title="Move down"
									disabled={i === items.length - 1}
									onClick={() => swap(i, i + 1)}
								>
									<FiArrowDown aria-hidden="true" />
								</AdminButton>
								<AdminButton
									size="icon"
									aria-label={`Remove ${name}`}
									// The last one is the pattern for new ones; hide the section instead.
									title={items.length === 1 ? "Hide the section to remove the last one" : "Remove"}
									disabled={items.length === 1}
									onClick={() => change((list) => list.filter((_, at) => at !== i))}
								>
									<FiTrash2 aria-hidden="true" />
								</AdminButton>
							</div>
							{Object.entries(item).map(([k, v]) => renderValue(sectionId, [...path, i, k], v))}
						</div>
					);
				})}
				<div>
					<AdminButton onClick={() => change((list) => [...list, blankLike(list[list.length - 1])])}>
						Add another
					</AdminButton>
				</div>
			</ListStyled>
		);
	}

	function renderValue(sectionId: string, path: TPath, value: unknown): ReactNode {
		const key = String(path[path.length - 1]);
		const id = `${sectionId}-${path.join("-")}`;

		if (Array.isArray(value)) {
			const items = value.filter((item) => item && typeof item === "object");
			return items.length ? renderList(sectionId, path, items) : null;
		}
		// Numbers, booleans, and nested objects round-trip unchanged on save; the
		// editor only exposes text.
		if (typeof value !== "string") return null;

		const set = (next: string) => edit(sectionId, path, () => next);
		if (key === "image") {
			return <MediaField key={id} id={id} label={fieldLabel(key)} value={value} onChange={set} />;
		}
		const long = LONG_FIELDS.includes(key) || value.length > 60;
		return (
			<AdminField key={id} label={fieldLabel(key)} htmlFor={id} hint={FIELD_HINTS[key]}>
				{long ? (
					<AdminTextarea
						id={id}
						rows={Math.min(14, Math.max(3, Math.ceil(value.length / 80)))}
						value={value}
						onChange={(e) => set(e.target.value)}
					/>
				) : (
					<AdminInput id={id} value={value} onChange={(e) => set(e.target.value)} />
				)}
			</AdminField>
		);
	}

	function renderSection(section: ISiteSection, i: number, all: ISiteSection[]) {
		const name = sectionName(section.type);
		const title = typeof section.fields.title === "string" ? section.fields.title : "";
		const listPage = LIST_PAGES[section.type];
		return (
			<Panel
				key={`${slug}-${section.id}`}
				id={`${slug}-${section.id}`}
				name={name}
				detail={title}
				muted={!section.visible}
				isOpen={open[`${slug}-${section.id}`] ?? false}
				onToggle={(next) => setOpen((o) => ({ ...o, [`${slug}-${section.id}`]: next }))}
				editable={editable}
				controls={
					<>
						<div className="state">
							<AdminToggle
								label={section.visible ? "Shown" : "Hidden"}
								ariaLabel={`Show ${name} on the page`}
								checked={section.visible}
								disabled={!editable}
								onChange={(next) =>
									mutatePage((d) => {
										const target = d.sections.find((s) => s.id === section.id);
										if (target) target.visible = next;
									})
								}
							/>
						</div>
						<AdminButton
							size="icon"
							aria-label={`Move ${name} up`}
							title="Move up"
							disabled={!editable || i === 0}
							onClick={() => moveSection(section.id, -1)}
						>
							<FiArrowUp aria-hidden="true" />
						</AdminButton>
						<AdminButton
							size="icon"
							aria-label={`Move ${name} down`}
							title="Move down"
							disabled={!editable || i === all.length - 1}
							onClick={() => moveSection(section.id, 1)}
						>
							<FiArrowDown aria-hidden="true" />
						</AdminButton>
					</>
				}
			>
				{Object.entries(section.fields).map(([key, value]) => renderValue(section.id, [key], value))}
				{listPage && (
					<p>
						The list in this section comes from <Link href={listPage.href}>{listPage.label}</Link>.
					</p>
				)}
			</Panel>
		);
	}

	if (!page) return <AdminNotice tone="danger">No content to edit.</AdminNotice>;

	const pageName = (s: string) => PAGE_LABELS[s] ?? humanise(s);

	return (
		<>
			<PageHeader
				title="Pages"
				subtitle={
					editable
						? "Choose a page, open a section to change it, then save. Nothing changes on your site until you save."
						: "You can look at the pages here, but not change them."
				}
			/>

			<EditorStyled>
				<nav className="pages" aria-label="Pages of your site">
					{slugs.map((s) => (
						<button
							key={s}
							type="button"
							aria-current={s === slug ? "true" : undefined}
							onClick={() => setSlug(s)}
						>
							{pageName(s)}
							{changed.includes(s) && <span className="edited">Edited</span>}
						</button>
					))}
				</nav>
				<div className="page-select">
					<AdminField label="Page" htmlFor="content-page">
						<AdminSelect
							id="content-page"
							value={slug}
							onChange={setSlug}
							options={slugs.map((s) => ({
								value: s,
								label: changed.includes(s) ? `${pageName(s)} (edited)` : pageName(s),
							}))}
						/>
					</AdminField>
				</div>

				<div className="sections">
					<div className="page-head">
						<h2>{pageName(slug)}</h2>
						<AdminButton as="a" href={PAGE_PATHS[slug] ?? `/${slug}`} target="_blank" rel="noopener">
							View page
							<FiExternalLink aria-hidden="true" />
						</AdminButton>
					</div>

					{[...page.sections].sort((a, b) => a.order - b.order).map(renderSection)}

					<Panel
						id={`${slug}-search`}
						name="Google and browser tab"
						detail={page.metaTitle}
						isOpen={open.search ?? false}
						onToggle={(next) => setOpen((o) => ({ ...o, search: next }))}
						editable={editable}
					>
						<AdminField
							label="Page title"
							htmlFor="meta-title"
							hint="Shown on the browser tab and as the headline in Google."
						>
							<AdminInput
								id="meta-title"
								value={page.metaTitle}
								onChange={(e) => {
									const { value } = e.target;
									mutatePage((d) => {
										d.metaTitle = value;
									});
								}}
							/>
						</AdminField>
						<AdminField
							label="Search description"
							htmlFor="meta-description"
							hint="The short text under the headline in Google. Aim for one or two sentences."
						>
							<AdminTextarea
								id="meta-description"
								rows={3}
								value={page.metaDescription}
								onChange={(e) => {
									const { value } = e.target;
									mutatePage((d) => {
										d.metaDescription = value;
									});
								}}
							/>
						</AdminField>
					</Panel>
				</div>
			</EditorStyled>

			<AdminSaveBar
				dirty={changed.length > 0}
				saving={saving}
				onSave={save}
				onDiscard={() => setContent(saved)}
			/>
		</>
	);
}

interface IPanelProps {
	id: string;
	name: string;
	detail?: string;
	muted?: boolean;
	isOpen: boolean;
	onToggle: (next: boolean) => void;
	editable: boolean;
	controls?: ReactNode;
	children: ReactNode;
}

// One section of the page: its name opens it, and its fields sit underneath.
function Panel({ id, name, detail, muted, isOpen, onToggle, editable, controls, children }: IPanelProps) {
	return (
		<PanelStyled data-muted={muted}>
			<div className="panel-head">
				<button
					type="button"
					className="panel-name"
					aria-expanded={isOpen}
					aria-controls={`${id}-fields`}
					onClick={() => onToggle(!isOpen)}
				>
					<FiChevronRight aria-hidden="true" />
					<span>
						<span className="name">{name}</span>
						{detail && <span className="detail">{detail}</span>}
					</span>
				</button>
				{controls && <div className="panel-controls">{controls}</div>}
			</div>
			{isOpen && (
				<fieldset id={`${id}-fields`} className="panel-fields" disabled={!editable}>
					{children}
				</fieldset>
			)}
		</PanelStyled>
	);
}
