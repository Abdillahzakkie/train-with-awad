"use client";

import { type FormEvent, useEffect, useState } from "react";
import { Button, Failure, FieldError, RichText, Success } from "@/components";
import { CHECKIN_STEPS } from "@/content/checkin";
import { useSubmitCheckin } from "@/hooks";
import Questions, { checkAnswers, FormStyled, type TAnswers } from "@/libs/Questions";

interface IProps {
	note: string;
	sentTitle: string;
	sentBody: string;
}

const QUESTIONS = CHECKIN_STEPS.flatMap((step) => step.questions);

// The weekly check-in, all on one page: clients fill it in every Sunday and know
// it by heart. Answers stay in memory only, as they do on the application form.
export default function CheckinWrapper({ note, sentTitle, sentBody }: IProps) {
	const submitCheckin = useSubmitCheckin();
	const [answers, setAnswers] = useState<TAnswers>({});
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [status, setStatus] = useState<"idle" | "submitting" | "sent" | "error">("idle");
	const [ready, setReady] = useState(false);

	// Until React takes over, the browser would submit the form itself and put the
	// answers in the page address.
	useEffect(() => setReady(true), []);

	// The form is long, so its end is far below the short message replacing it.
	useEffect(() => {
		if (status === "sent") window.scrollTo(0, 0);
	}, [status]);

	async function onSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (status === "submitting") return;
		const found = checkAnswers(QUESTIONS, answers);
		setErrors(found);
		if (Object.keys(found).length) return;
		setStatus("submitting");
		try {
			await submitCheckin(answers);
			setStatus("sent");
		} catch {
			setStatus("error");
		}
	}

	if (status === "sent") return <Success role="status" title={sentTitle} description={sentBody} />;

	return (
		<FormStyled onSubmit={onSubmit} noValidate>
			{CHECKIN_STEPS.map((step) => (
				<section key={step.title}>
					<h2>{step.title}</h2>
					<Questions
						questions={step.questions}
						answers={answers}
						errors={errors}
						disabled={!ready}
						onChange={(name, value) => setAnswers((prev) => ({ ...prev, [name]: value }))}
					/>
				</section>
			))}
			{note && <RichText>{note}</RichText>}
			{Object.keys(errors).length > 0 && (
				<FieldError>Some answers are missing or need fixing. They’re marked above.</FieldError>
			)}
			{status === "error" && (
				<Failure
					role="alert"
					title="Your check-in didn’t send"
					description="Your answers are still here. Check you’re online, then send it again."
				>
					<Button type="submit" variant="outline">
						Try again
					</Button>
				</Failure>
			)}
			<Button type="submit" variant="primary" size="lg" disabled={!ready || status === "submitting"}>
				{status === "submitting" ? "Sending…" : "Send check-in"}
			</Button>
		</FormStyled>
	);
}
