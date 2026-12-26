"use client";

import styled from "styled-components";

// Layout for the page editor. Every colour is an --adm-* token from adminTheme,
// so nothing here carries a literal.

// The pages down the side with the open one beside it; on a narrow screen the
// list becomes a menu above.
export const EditorStyled = styled.div`
	display: grid;
	grid-template-columns: minmax(0, 1fr);
	gap: 28px;

	.pages {
		display: none;
	}
	.sections {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: 12px;
		min-width: 0;
	}
	.page-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		margin-bottom: 4px;
	}
	h2 {
		margin: 0;
		font-size: 20px;
		font-weight: 700;
	}

	@media (min-width: 1100px) {
		grid-template-columns: 210px minmax(0, 1fr);

		.page-select {
			display: none;
		}
		.pages {
			position: sticky;
			top: 24px;
			display: grid;
			align-content: start;
			gap: 2px;
			align-self: start;
		}
		.pages button {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: 8px;
			min-height: 44px;
			padding: 8px 12px;
			border: 0;
			border-radius: var(--adm-r-sm);
			background: none;
			font: inherit;
			font-size: 15px;
			font-weight: 600;
			text-align: left;
			color: var(--adm-ink-2);
			cursor: pointer;
		}
		.pages button:hover {
			background: var(--adm-surface-2);
		}
		.pages button[aria-current] {
			background: var(--adm-surface);
			color: var(--adm-ink);
			box-shadow: var(--adm-shadow);
		}
		.pages button:focus-visible {
			outline: none;
			box-shadow: var(--adm-focus);
		}
		.edited {
			font-size: 13px;
			color: var(--adm-accent-strong);
		}
	}
`;

export const PanelStyled = styled.section`
	border: 1px solid var(--adm-line);
	border-radius: var(--adm-r);
	background: var(--adm-surface);
	box-shadow: var(--adm-shadow);

	&[data-muted="true"] .name,
	&[data-muted="true"] .detail {
		color: var(--adm-ink-3);
	}
	.panel-head {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 0 12px;
		padding-right: 16px;
	}
	.panel-name {
		flex: 1 1 260px;
		min-width: 0;
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: 72px;
		padding: 12px 8px 12px 18px;
		border: 0;
		border-radius: var(--adm-r);
		background: none;
		font: inherit;
		text-align: left;
		color: var(--adm-ink-3);
		cursor: pointer;
	}
	.panel-name > span {
		min-width: 0;
	}
	.panel-name:hover .name {
		text-decoration: underline;
	}
	.panel-name:focus-visible {
		outline: none;
		box-shadow: var(--adm-focus);
	}
	.panel-name svg {
		flex: none;
		width: 20px;
		height: 20px;
		transition: transform 0.15s ease;
	}
	.panel-name[aria-expanded="true"] svg {
		transform: rotate(90deg);
	}
	.name {
		display: block;
		font-size: 16px;
		font-weight: 650;
		color: var(--adm-ink);
	}
	.detail {
		display: block;
		margin-top: 2px;
		overflow: hidden;
		font-size: 14px;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.panel-controls {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.state {
		width: 124px;
		margin-right: 8px;
	}
	.panel-fields {
		display: grid;
		gap: 20px;
		min-width: 0;
		margin: 0;
		padding: 24px;
		border: 0;
		border-top: 1px solid var(--adm-line);
	}
	.panel-fields p {
		margin: 0;
		font-size: 15px;
		color: var(--adm-ink-2);
	}
	.panel-fields a {
		color: var(--adm-accent-strong);
		font-weight: 600;
	}

	@media (max-width: 640px) {
		.panel-controls {
			width: 100%;
			padding: 0 0 14px 18px;
		}
		.state {
			margin-right: auto;
		}
		.panel-fields {
			padding: 18px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.panel-name svg {
			transition: none;
		}
	}
`;

export const ListStyled = styled.fieldset`
	display: grid;
	gap: 12px;
	min-width: 0;
	margin: 0;
	padding: 0;
	border: 0;

	legend {
		padding: 0 0 10px;
		font-size: 15px;
		font-weight: 650;
		color: var(--adm-ink-2);
	}
	.item {
		display: grid;
		gap: 16px;
		min-width: 0;
		padding: 12px 16px 18px;
		border-radius: var(--adm-r-sm);
		background: var(--adm-bg);
	}
	.item-head {
		display: flex;
		align-items: center;
		gap: 6px;
	}
	.item-head span {
		margin-right: auto;
		font-size: 15px;
		font-weight: 650;
		color: var(--adm-ink);
	}
`;
