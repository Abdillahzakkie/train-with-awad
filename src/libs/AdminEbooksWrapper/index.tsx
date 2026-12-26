"use client";

import Media from "@/components/Media";
import { EBOOK_LINKS, ebookPrice } from "@/content/ebooks";
import AdminCollection, { type TStatus } from "@/libs/AdminCollection";
import { AdminField, AdminInput, AdminTextarea, PairStyled } from "@/libs/adminUi";
import MediaField from "@/libs/MediaField";

interface IEbookFields {
	slug: string;
	title: string;
	blurb: string;
	cover: string;
	buyUrl: string;
	status: TStatus;
}

interface IEbookItem extends IEbookFields {
	id: string;
	order: number;
	priceGBP: number;
}

interface IEbookForm extends IEbookFields {
	priceGBP: string;
}

const BLANK: IEbookForm = { slug: "", title: "", blurb: "", priceGBP: "", cover: "", buyUrl: "", status: "Draft" };

// A pasted "payhip.com/b/…" would open as a page on this site.
const withScheme = (url: string) => (!url || /^https?:\/\//i.test(url) ? url : `https://${url}`);

const slugify = (value: string) =>
	value
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/(^-|-$)/g, "");

const slugOf = (form: IEbookForm) => slugify(form.slug) || slugify(form.title);
const coverOf = (item: IEbookItem) => item.cover || EBOOK_LINKS[item.slug]?.cover || "";
const buyUrlOf = (item: IEbookItem) => item.buyUrl || EBOOK_LINKS[item.slug]?.buyUrl || "";

function validate(form: IEbookForm, others: IEbookItem[]) {
	const errors: Record<string, string> = {};
	if (!form.title.trim()) errors.title = "Enter a title.";
	// An empty box must not quietly become a free ebook.
	if (!form.priceGBP.trim() || !(Number(form.priceGBP) >= 0))
		errors.priceGBP = "Enter a price. Use 0 for a free one.";
	if (others.some((item) => item.slug === slugOf(form))) errors.slug = "Another ebook already uses this web address.";
	return errors;
}

export default function AdminEbooksWrapper({ sectionHidden }: { sectionHidden: boolean }) {
	return (
		<AdminCollection<IEbookItem, IEbookForm>
			resource="ebooks"
			permission="ebooks"
			title="Ebooks"
			subtitle="The ebooks in your shop, in the order visitors see them."
			noun="ebook"
			emptyText="Add your first ebook and it appears in your shop."
			deleteText="and its page will be removed from your shop."
			hiddenOn={sectionHidden ? { slug: "ebooks", name: "Ebooks" } : undefined}
			blank={BLANK}
			toForm={(item) => ({
				slug: item.slug,
				title: item.title,
				blurb: item.blurb,
				priceGBP: String(item.priceGBP),
				cover: coverOf(item),
				buyUrl: buyUrlOf(item),
				status: item.status,
			})}
			toPayload={(form) => ({
				...form,
				title: form.title.trim(),
				slug: slugOf(form),
				priceGBP: Number(form.priceGBP),
				buyUrl: withScheme(form.buyUrl.trim()),
			})}
			validate={validate}
			row={(item) => ({
				title: item.title,
				thumb: coverOf(item) ? <Media src={coverOf(item)} alt="" still /> : " ",
				meta: (
					<>
						{ebookPrice(item.priceGBP)}
						{!buyUrlOf(item) && <span className="warn"> · No Payhip link, so nobody can get it yet</span>}
					</>
				),
			})}
		>
			{({ form, set, errors, editingId }) => (
				<>
					<PairStyled>
						<AdminField label="Title" htmlFor="e-title" required error={errors.title}>
							<AdminInput
								id="e-title"
								value={form.title}
								onChange={(e) => set({ title: e.target.value })}
							/>
						</AdminField>
						<AdminField
							label="Price in pounds"
							htmlFor="e-price"
							required
							error={errors.priceGBP}
							hint="Use 0 for a free one. Match the price on Payhip, which is what buyers pay."
						>
							<AdminInput
								id="e-price"
								type="number"
								inputMode="decimal"
								min={0}
								step={0.01}
								placeholder="9.99"
								value={form.priceGBP}
								onChange={(e) => set({ priceGBP: e.target.value })}
							/>
						</AdminField>
					</PairStyled>
					<AdminField label="Short description" htmlFor="e-blurb">
						<AdminTextarea
							id="e-blurb"
							value={form.blurb}
							onChange={(e) => set({ blurb: e.target.value })}
						/>
					</AdminField>
					<AdminField
						label="Payhip link"
						htmlFor="e-buy"
						hint="Copy it from the book's page on Payhip. The Buy button opens it."
					>
						<AdminInput
							id="e-buy"
							inputMode="url"
							placeholder="https://payhip.com/b/…"
							value={form.buyUrl}
							onChange={(e) => set({ buyUrl: e.target.value })}
						/>
					</AdminField>
					<MediaField id="e-cover" label="Cover" value={form.cover} onChange={(cover) => set({ cover })} />
					<AdminField
						label="Web address"
						htmlFor="e-slug"
						error={errors.slug}
						hint={
							editingId
								? "Changing this breaks links people have already saved or shared."
								: "Leave it empty to make one from the title."
						}
					>
						<AdminInput
							id="e-slug"
							value={form.slug}
							placeholder={slugify(form.title)}
							onChange={(e) => set({ slug: e.target.value })}
						/>
					</AdminField>
				</>
			)}
		</AdminCollection>
	);
}
