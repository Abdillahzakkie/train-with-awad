"use client";

import Link from "next/link";
import AdminCollection, { type TStatus } from "@/libs/AdminCollection";
import { AdminField, AdminInput, AdminSelect, AdminTextarea, AdminToggle, PairStyled } from "@/libs/adminUi";

interface IPlanFields {
	name: string;
	priceLabel: string;
	blurb: string;
	featured: boolean;
	ctaHref: string;
	status: TStatus;
}

interface IPlanItem extends IPlanFields {
	id: string;
	order: number;
	features: string[];
}

interface IPlanForm extends IPlanFields {
	features: string;
}

const BLANK: IPlanForm = {
	name: "",
	priceLabel: "",
	blurb: "",
	features: "",
	featured: false,
	ctaHref: "/apply",
	status: "Draft",
};

const PAGES = [
	{ value: "/online-coaching", label: "Online coaching" },
	{ value: "/in-person-coaching", label: "In-person coaching" },
	{ value: "/ebooks", label: "Ebooks" },
	{ value: "/apply", label: "Application form" },
];

export default function AdminPlansWrapper({ sectionHidden }: { sectionHidden: boolean }) {
	return (
		<AdminCollection<IPlanItem, IPlanForm>
			resource="plans"
			permission="plans"
			title="Coaching plans"
			subtitle={
				<>
					The “ways to train” cards on your home page. To change the 3, 4 and 6 month prices, go to{" "}
					<Link href="/admin/content?page=online-coaching">Pages → Online coaching</Link>.
				</>
			}
			noun="plan"
			emptyText="Add a way to train with you and it appears on your home page."
			deleteText="will be removed from your home page."
			hiddenOn={sectionHidden ? { slug: "home", name: "Home" } : undefined}
			blank={BLANK}
			toForm={({ name, priceLabel, blurb, features, featured, ctaHref, status }) => ({
				name,
				priceLabel,
				blurb,
				features: features.join("\n"),
				featured,
				ctaHref,
				status,
			})}
			toPayload={(form) => ({
				...form,
				features: form.features
					.split("\n")
					.map((line) => line.trim())
					.filter(Boolean),
			})}
			validate={(form) => ({
				...(!form.name.trim() && { name: "Enter a name." }),
				...(!form.priceLabel.trim() && { priceLabel: "Enter a price." }),
			})}
			row={(item) => ({
				title: item.name,
				meta: `${item.priceLabel}${item.featured ? " · Highlighted as most popular" : ""}`,
			})}
		>
			{({ form, set, errors }) => (
				<>
					<PairStyled>
						<AdminField label="Name" htmlFor="p-name" required error={errors.name}>
							<AdminInput id="p-name" value={form.name} onChange={(e) => set({ name: e.target.value })} />
						</AdminField>
						<AdminField
							label="Price"
							htmlFor="p-price"
							required
							error={errors.priceLabel}
							hint="For example: £40/session or From £297."
						>
							<AdminInput
								id="p-price"
								value={form.priceLabel}
								onChange={(e) => set({ priceLabel: e.target.value })}
							/>
						</AdminField>
					</PairStyled>
					<AdminField label="Short description" htmlFor="p-blurb">
						<AdminTextarea
							id="p-blurb"
							value={form.blurb}
							onChange={(e) => set({ blurb: e.target.value })}
						/>
					</AdminField>
					<AdminField label="What's included" htmlFor="p-features" hint="One point per line.">
						<AdminTextarea
							id="p-features"
							rows={5}
							value={form.features}
							onChange={(e) => set({ features: e.target.value })}
						/>
					</AdminField>
					<AdminField label="The button opens" htmlFor="p-cta">
						<AdminSelect
							id="p-cta"
							value={form.ctaHref}
							// A link saved before this list existed stays selectable.
							options={
								form.ctaHref && !PAGES.some((page) => page.value === form.ctaHref)
									? [...PAGES, { value: form.ctaHref, label: form.ctaHref }]
									: PAGES
							}
							onChange={(ctaHref) => set({ ctaHref })}
						/>
					</AdminField>
					<AdminToggle
						checked={form.featured}
						label="Highlight as “Most popular”"
						ariaLabel="Highlight as most popular"
						onChange={(featured) => set({ featured })}
					/>
				</>
			)}
		</AdminCollection>
	);
}
