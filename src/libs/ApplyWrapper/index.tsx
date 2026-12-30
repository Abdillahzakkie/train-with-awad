"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { Button, Failure, Success } from "@/components";
import { APPLICATION_STEPS } from "@/content/application";
import { useSubmitLead } from "@/hooks";
import Questions, { checkAnswers, FormStyled, type TAnswers } from "@/libs/Questions";
import { ActionsStyled, StepHeadStyled } from "./styled";

type TStatus = "idle" | "submitting" | "sent" | "error";

interface IProps {
	// The answers the admin controls, by question name (packages, start date).
	options: Record<string, string[]>;
	chosenPackage?: string;
	// The pricing region these prices came from, saved with the application.
	region?: string;
}

// The coaching application, one step on screen at a time. Each step is checked
// with the server's schema before the next. Answers stay in memory only: they
// include health details, so nothing is written to the browser's storage.
export default function ApplyWrapper({ options, chosenPackage, region }: IProps) {
	const submitLead = useSubmitLead();
	const [index, setIndex] = useState(0);
	const [answers, setAnswers] = useState<TAnswers>(chosenPackage ? { package: chosenPackage } : {});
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
		const found = checkAnswers(step.questions, answers);
		setErrors(found);
		if (Object.keys(found).length) return;
		if (!last) {
			go(index + 1);
			return;
		}
		setStatus("submitting");
		try {
			await submitLead({ ...answers, region });
			setStatus("sent");
		} catch {
			setStatus("error");
		}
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

			<Questions
				questions={step.questions}
				answers={answers}
				errors={errors}
				options={options}
				disabled={!ready}
				onChange={(name, value) => setAnswers((prev) => ({ ...prev, [name]: value }))}
			/>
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
