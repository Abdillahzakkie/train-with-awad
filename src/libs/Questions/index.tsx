"use client";

import { Field, FieldError, Hint, Input, inlineText, Label } from "@/components";
import type { IQuestion } from "@/content/application";
import { answersSchema } from "@/server/validators/lead";
import { ChoicesStyled, ConsentStyled, QuestionsStyled } from "./styled";

export { FormStyled } from "./styled";

export type TAnswer = string | string[] | boolean;
export type TAnswers = Record<string, TAnswer>;

const AUTOCOMPLETE: Record<string, string> = { name: "name", email: "email", whatsapp: "tel" };

/**
 * Check answers with the server's own schema. Returns a message by question name
 * and takes the person to the first question that has one.
 */
export function checkAnswers(questions: IQuestion[], answers: TAnswers): Record<string, string> {
	const found: Record<string, string> = {};
	const parsed = answersSchema(questions).safeParse(answers);
	for (const issue of parsed.error?.issues ?? []) found[String(issue.path[0])] ??= issue.message;
	const first = questions.find((question) => found[question.name]);
	if (first) document.getElementById(first.name)?.focus();
	return found;
}

interface IProps {
	questions: IQuestion[];
	answers: TAnswers;
	errors: Record<string, string>;
	// Answers the admin controls, by question name.
	options?: Record<string, string[]>;
	disabled: boolean;
	onChange: (name: string, value: TAnswer) => void;
}

// Renders form questions from their definitions, for the application and the
// weekly check-in.
export default function Questions({ questions, answers, errors, options = {}, disabled, onChange: set }: IProps) {
	function renderQuestion(question: IQuestion) {
		const { name, type } = question;
		const value = answers[name];
		const errorId = `${name}-error`;
		const error = errors[name] && <FieldError id={errorId}>{errors[name]}</FieldError>;
		const hintId = `${name}-hint`;
		const hint = question.hint && <Hint id={hintId}>{question.hint}</Hint>;
		const described = {
			"aria-invalid": Boolean(error),
			"aria-describedby": [hint && hintId, error && errorId].filter(Boolean).join(" ") || undefined,
		};
		const optional = question.optional && <Hint>(optional)</Hint>;

		if (type === "consent") {
			return (
				<ConsentStyled key={name}>
					<label>
						<input
							id={name}
							type="checkbox"
							checked={value === true}
							onChange={(event) => set(name, event.target.checked)}
							{...described}
						/>
						<span>{inlineText(question.label, true)}</span>
					</label>
					{error}
				</ConsentStyled>
			);
		}

		if (type === "choice" || type === "multi") {
			const picked = Array.isArray(value) ? value : [];
			return (
				<ChoicesStyled key={name} aria-describedby={described["aria-describedby"]}>
					<legend>
						{question.label} {optional}
					</legend>
					{hint}
					<div className="options">
						{(question.options ?? options[name] ?? []).map((option, i) => (
							<label key={option}>
								<input
									id={i === 0 ? name : undefined}
									type={type === "multi" ? "checkbox" : "radio"}
									name={name}
									checked={type === "multi" ? picked.includes(option) : value === option}
									onChange={(event) =>
										set(
											name,
											type === "choice"
												? option
												: event.target.checked
													? [...picked, option]
													: picked.filter((item) => item !== option),
										)
									}
								/>
								{option}
							</label>
						))}
					</div>
					{error}
				</ChoicesStyled>
			);
		}

		return (
			<Field key={name} invalid={Boolean(error)}>
				<Label htmlFor={name}>
					{question.label} {optional}
				</Label>
				{hint}
				<Input
					id={name}
					name={name}
					multiline={type === "textarea"}
					type={type === "email" || type === "tel" ? type : undefined}
					inputMode={type === "number" ? "numeric" : type === "decimal" ? "decimal" : undefined}
					autoComplete={AUTOCOMPLETE[name] ?? "off"}
					value={typeof value === "string" ? value : ""}
					onChange={(event) => set(name, event.target.value)}
					{...described}
				/>
				{error}
			</Field>
		);
	}

	return <QuestionsStyled disabled={disabled}>{questions.map(renderQuestion)}</QuestionsStyled>;
}
