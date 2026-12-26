"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { Button, Failure, Field, FieldError, Hint, Input, inlineText, Label, Success } from "@/components";
import { APPLICATION_STEPS, type IQuestion } from "@/content/application";
import { useSubmitLead } from "@/hooks";
import { answersSchema } from "@/server/validators/lead";
import { ActionsStyled, ChoicesStyled, ConsentStyled, FormStyled, QuestionsStyled, StepHeadStyled } from "./styled";

type TAnswer = string | string[] | boolean;
type TStatus = "idle" | "submitting" | "sent" | "error";

interface IProps {
	// The answers the admin controls, by question name (packages, start date).
	options: Record<string, string[]>;
	chosenPackage?: string;
	// The pricing region these prices came from, saved with the application.
	region?: string;
}

const AUTOCOMPLETE: Record<string, string> = { name: "name", email: "email", whatsapp: "tel" };

// The coaching application, one step on screen at a time. Each step is checked
// with the server's schema before the next. Answers stay in memory only: they
// include health details, so nothing is written to the browser's storage.
export default function ApplyWrapper({ options, chosenPackage, region }: IProps) {
	const submitLead = useSubmitLead();
	const [index, setIndex] = useState(0);
	const [answers, setAnswers] = useState<Record<string, TAnswer>>(chosenPackage ? { package: chosenPackage } : {});
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [status, setStatus] = useState<TStatus>("idle");
	const [ready, setReady] = useState(false);
	const headingRef = useRef<HTMLHeadingElement>(null);
	const moved = useRef(false);

	const step = APPLICATION_STEPS[index];
	const last = index === APPLICATION_STEPS.length - 1;

	// Until React takes over, the browser would submit the form itself and put the
	// answers in the page address. The button and fields wait for it.
	useEffect(() => setReady(true), []);

	// Take keyboard and screen-reader users to the top of the new step.
	useEffect(() => {
		if (moved.current) headingRef.current?.focus();
	}, [index]);

	function go(to: number) {
		moved.current = true;
		setErrors({});
		setStatus("idle");
		setIndex(to);
	}

	async function onSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (status === "submitting") return;
		const parsed = answersSchema(step.questions).safeParse(answers);
		if (!parsed.success) {
			const found: Record<string, string> = {};
			for (const issue of parsed.error.issues) found[String(issue.path[0])] ??= issue.message;
			setErrors(found);
			const first = step.questions.find((question) => found[question.name]);
			if (first) document.getElementById(first.name)?.focus();
			return;
		}
		if (!last) {
			go(index + 1);
			return;
		}
		setErrors({});
		setStatus("submitting");
		try {
			await submitLead({ ...answers, region });
			setStatus("sent");
		} catch {
			setStatus("error");
		}
	}

	function set(name: string, value: TAnswer) {
		setAnswers((prev) => ({ ...prev, [name]: value }));
	}

	function renderQuestion(question: IQuestion) {
		const { name, type } = question;
		const value = answers[name];
		const errorId = `${name}-error`;
		const error = errors[name] && <FieldError id={errorId}>{errors[name]}</FieldError>;
		const described = { "aria-invalid": Boolean(error), "aria-describedby": error ? errorId : undefined };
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
				<Input
					id={name}
					name={name}
					multiline={type === "textarea"}
					type={type === "textarea" || type === "number" ? undefined : type}
					inputMode={type === "number" ? "numeric" : undefined}
					autoComplete={AUTOCOMPLETE[name] ?? "off"}
					value={typeof value === "string" ? value : ""}
					onChange={(event) => set(name, event.target.value)}
					{...described}
				/>
				{error}
			</Field>
		);
	}

	if (status === "sent") {
		return (
			<Success
				role="status"
				title="Application sent."
				description="Thanks. I’ll read it and message you within 48 hours."
			/>
		);
	}

	return (
		<FormStyled onSubmit={onSubmit} noValidate>
			<StepHeadStyled>
				Step {index + 1} of {APPLICATION_STEPS.length}
				<h3 ref={headingRef} tabIndex={-1}>
					{step.title}
				</h3>
			</StepHeadStyled>

			<QuestionsStyled disabled={!ready}>{step.questions.map(renderQuestion)}</QuestionsStyled>
			{step.note && <p style={{ margin: 0 }}>{step.note}</p>}

			{status === "error" && (
				<Failure
					role="alert"
					title="Your application didn’t send"
					description="Your answers are still here. Check you’re online, then try again."
				>
					<Button type="submit" variant="primary">
						Try again
					</Button>
				</Failure>
			)}

			<ActionsStyled>
				{index > 0 && (
					<Button variant="outline" onClick={() => go(index - 1)} disabled={status === "submitting"}>
						Back
					</Button>
				)}
				<Button type="submit" variant="primary" disabled={!ready || status === "submitting"}>
					{status === "submitting" ? "Sending…" : last ? "Send application" : "Next"}
				</Button>
			</ActionsStyled>
		</FormStyled>
	);
}
