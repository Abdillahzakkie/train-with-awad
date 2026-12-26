"use client";

import styled from "styled-components";

export const PanelStyled = styled.section`
	border: 1px solid var(--adm-line);
	border-radius: var(--adm-r);
	background: var(--adm-surface);
	box-shadow: var(--adm-shadow);
	padding: 20px 24px;

	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
	}
	h2 {
		margin: 0;
		font-size: 18px;
		font-weight: 700;
	}
	header a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		font-size: 15px;
		font-weight: 650;
		color: var(--adm-accent-strong);
	}
	p {
		margin: 6px 0 4px;
		font-size: 15px;
		color: var(--adm-ink-3);
	}
	ul {
		list-style: none;
		margin: 6px 0 0;
		padding: 0;
	}
	li {
		border-top: 1px solid var(--adm-line);
	}
	li a {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding: 12px 0;
		font-size: 14px;
		color: var(--adm-ink-3);
		text-decoration: none;
	}
	li a:hover strong {
		text-decoration: underline;
	}
	a:focus-visible {
		outline: none;
		border-radius: 6px;
		box-shadow: var(--adm-focus);
	}
	strong {
		display: block;
		font-size: 16px;
		font-weight: 650;
		color: var(--adm-ink);
	}
	time {
		flex: none;
	}
`;

export const JobsStyled = styled.nav.attrs({ "aria-label": "Common jobs" })`
	display: grid;
	gap: 12px;

	@media (min-width: 720px) {
		grid-template-columns: 1fr 1fr;
	}
	a {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding: 18px 20px;
		border: 1px solid var(--adm-line);
		border-radius: var(--adm-r);
		background: var(--adm-surface);
		font-size: 14px;
		line-height: 1.45;
		color: var(--adm-ink-3);
		text-decoration: none;
	}
	a:hover {
		border-color: var(--adm-line-2);
	}
	a:focus-visible {
		outline: none;
		box-shadow: var(--adm-focus);
	}
	strong {
		display: block;
		margin-bottom: 2px;
		font-size: 16px;
		font-weight: 650;
		color: var(--adm-ink);
	}
	svg {
		flex: none;
		width: 20px;
		height: 20px;
	}
`;
