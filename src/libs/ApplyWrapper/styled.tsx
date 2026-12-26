"use client";
import styled from "styled-components";

export const FormStyled = styled.form`
	display: flex;
	flex-direction: column;
	gap: 24px;
	max-width: 720px;
	padding: var(--tw-pad);
	background: var(--tw-card-bg);
	border: 1px solid var(--tw-line);
	border-radius: var(--tw-radius);
`;

export const QuestionsStyled = styled.fieldset`
	display: flex;
	flex-direction: column;
	gap: 24px;
	margin: 0;
	padding: 0;
	border: 0;
	min-width: 0;
`;

export const StepHeadStyled = styled.div`
	color: var(--tw-text-2);
	font-size: var(--tw-fs-sm);

	h3 {
		margin: 4px 0 0;
		color: var(--tw-text);
		font-size: var(--tw-fs-lg);
		outline: none;
	}
`;

export const ChoicesStyled = styled.fieldset`
	margin: 0;
	padding: 0;
	border: 0;
	min-width: 0;

	legend {
		margin-bottom: 8px;
		padding: 0;
		font-size: var(--tw-fs-sm);
		font-weight: 700;
	}
	.options {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-bottom: 6px;
	}
	.options label {
		display: flex;
		align-items: center;
		gap: 8px;
		min-height: 44px;
		padding: 8px 14px;
		background: var(--tw-surface);
		border: 1px solid var(--tw-line-2);
		border-radius: var(--tw-radius-sm);
		cursor: pointer;
	}
	.options label:has(:checked) {
		border-color: var(--tw-accent);
		box-shadow: inset 0 0 0 1px var(--tw-accent);
	}
`;

export const ConsentStyled = styled.div`
	label {
		display: flex;
		align-items: flex-start;
		gap: 12px;
		line-height: 1.5;
		cursor: pointer;
	}
	input {
		flex: none;
		width: 22px;
		height: 22px;
		margin: 1px 0 0;
	}
`;

export const ActionsStyled = styled.div`
	display: flex;
	flex-wrap: wrap;
	justify-content: space-between;
	gap: 12px;

	/* Next stays on the right on the first step, where there is no Back. */
	button:last-child {
		margin-left: auto;
	}
`;
