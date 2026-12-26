"use client";

import styled from "styled-components";

export const FilterStyled = styled.div`
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: space-between;
	gap: 12px;

	input {
		flex: 1 1 220px;
		max-width: 340px;
	}
	@media (max-width: 640px) {
		input {
			max-width: none;
		}
	}
`;

export const ContactStyled = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: 10px;
`;

export const AnswersStyled = styled.section`
	h3 {
		margin: 8px 0 4px;
		font-size: 17px;
		font-weight: 700;
	}
	dl {
		margin: 0;
	}
	dl > div {
		display: grid;
		gap: 4px 24px;
		padding: 12px 0;
		border-bottom: 1px solid var(--adm-line);
	}
	dt {
		font-size: 14px;
		line-height: 1.5;
		color: var(--adm-ink-3);
	}
	dd {
		margin: 0;
		font-size: 16px;
		line-height: 1.5;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
	dd[data-empty="true"] {
		color: var(--adm-ink-3);
	}

	@media (min-width: 640px) {
		dl > div {
			grid-template-columns: 2fr 3fr;
		}
	}
`;
