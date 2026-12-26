"use client";

import AdminCollection, { type TStatus } from "@/libs/AdminCollection";
import { AdminField, AdminInput, AdminSelect, AdminTextarea, PairStyled } from "@/libs/adminUi";

interface ITestimonialItem {
	id: string;
	order: number;
	name: string;
	quote: string;
	detail?: string;
	rating?: number;
	status: TStatus;
}

interface ITestimonialForm {
	name: string;
	quote: string;
	detail: string;
	rating: string;
	status: TStatus;
}

const BLANK: ITestimonialForm = { name: "", quote: "", detail: "", rating: "0", status: "Draft" };

const stars = (rating: number) => "★".repeat(rating) + "☆".repeat(5 - rating);

const RATINGS = [
	{ value: "0", label: "No rating" },
	...[5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: `${stars(n)}  ${n} out of 5` })),
];

export default function AdminTestimonialsWrapper({ sectionHidden }: { sectionHidden: boolean }) {
	return (
		<AdminCollection<ITestimonialItem, ITestimonialForm>
			resource="testimonials"
			permission="testimonials"
			title="Testimonials"
			subtitle="What clients say about you, shown on your Results page."
			noun="testimonial"
			emptyText="Add what a client said and it appears on your Results page."
			deleteText="will be removed from your Results page."
			hiddenOn={sectionHidden ? { slug: "testimonials", name: "Results" } : undefined}
			blank={BLANK}
			toForm={(item) => ({
				name: item.name,
				quote: item.quote,
				detail: item.detail ?? "",
				rating: String(item.rating ?? 0),
				status: item.status,
			})}
			toPayload={(form) => ({ ...form, detail: form.detail.trim(), rating: Number(form.rating) })}
			validate={(form) => ({
				...(!form.name.trim() && { name: "Enter the client's name." }),
				...(!form.quote.trim() && { quote: "Enter what they said." }),
			})}
			row={(item) => ({
				title: item.name,
				meta: (
					<>
						{item.rating ? `${stars(item.rating)} ` : ""}
						{item.quote}
					</>
				),
			})}
		>
			{({ form, set, errors }) => (
				<>
					<AdminField label="Client's name" htmlFor="t-name" required error={errors.name}>
						<AdminInput id="t-name" value={form.name} onChange={(e) => set({ name: e.target.value })} />
					</AdminField>
					<AdminField label="What they said" htmlFor="t-quote" required error={errors.quote}>
						<AdminTextarea
							id="t-quote"
							rows={5}
							value={form.quote}
							onChange={(e) => set({ quote: e.target.value })}
						/>
					</AdminField>
					<PairStyled>
						<AdminField
							label="Line under their name"
							htmlFor="t-detail"
							hint="For example: Online coaching · 14 months."
						>
							<AdminInput
								id="t-detail"
								value={form.detail}
								onChange={(e) => set({ detail: e.target.value })}
							/>
						</AdminField>
						<AdminField label="Rating" htmlFor="t-rating">
							<AdminSelect
								id="t-rating"
								value={form.rating}
								options={RATINGS}
								onChange={(rating) => set({ rating })}
							/>
						</AdminField>
					</PairStyled>
				</>
			)}
		</AdminCollection>
	);
}
