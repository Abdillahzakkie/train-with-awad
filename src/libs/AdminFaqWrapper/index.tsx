"use client";

import AdminCollection, { type TStatus } from "@/libs/AdminCollection";
import { AdminField, AdminInput, AdminTextarea } from "@/libs/adminUi";

interface IFaqForm {
	question: string;
	answer: string;
	status: TStatus;
}

interface IFaqItem extends IFaqForm {
	id: string;
	order: number;
}

const BLANK: IFaqForm = { question: "", answer: "", status: "Draft" };

export default function AdminFaqWrapper({ sectionHidden }: { sectionHidden: boolean }) {
	return (
		<AdminCollection<IFaqItem, IFaqForm>
			resource="faq"
			permission="faq"
			title="FAQ"
			subtitle="Questions people ask you, in the order they appear on your FAQ page."
			noun="question"
			emptyText="Add a question people often ask and it appears on your FAQ page."
			deleteText="will be removed from your FAQ page."
			hiddenOn={sectionHidden ? { slug: "faq", name: "FAQ" } : undefined}
			blank={BLANK}
			toForm={({ question, answer, status }) => ({ question, answer, status })}
			toPayload={(form) => ({ ...form })}
			validate={(form) => ({
				...(!form.question.trim() && { question: "Enter the question." }),
				...(!form.answer.trim() && { answer: "Enter your answer." }),
			})}
			row={(item) => ({ title: item.question, meta: item.answer })}
		>
			{({ form, set, errors }) => (
				<>
					<AdminField label="Question" htmlFor="faq-q" required error={errors.question}>
						<AdminInput
							id="faq-q"
							value={form.question}
							onChange={(e) => set({ question: e.target.value })}
						/>
					</AdminField>
					<AdminField label="Answer" htmlFor="faq-a" required error={errors.answer}>
						<AdminTextarea
							id="faq-a"
							rows={7}
							value={form.answer}
							onChange={(e) => set({ answer: e.target.value })}
						/>
					</AdminField>
				</>
			)}
		</AdminCollection>
	);
}
