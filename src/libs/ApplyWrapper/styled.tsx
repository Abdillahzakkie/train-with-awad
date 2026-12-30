"use client";
import styled from "styled-components";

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
