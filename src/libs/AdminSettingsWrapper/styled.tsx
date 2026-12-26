"use client";

import styled from "styled-components";

// One group of settings: what it is on the left, its controls on the right. A
// fieldset, so a person who may only look gets every control turned off at once.
export const GroupStyled = styled.fieldset`
	display: grid;
	gap: 16px 32px;
	min-width: 0;
	margin: 0;
	padding: 0 0 8px;
	border: 0;

	@media (min-width: 900px) {
		grid-template-columns: 260px minmax(0, 1fr);
	}
	h2 {
		margin: 0 0 6px;
		font-size: 18px;
		font-weight: 700;
	}
	p {
		margin: 0;
		font-size: 15px;
		line-height: 1.5;
		color: var(--adm-ink-3);
	}
	.panel {
		display: grid;
		gap: 20px;
		min-width: 0;
		padding: 24px;
		border: 1px solid var(--adm-line);
		border-radius: var(--adm-r);
		background: var(--adm-surface);
		box-shadow: var(--adm-shadow);
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}
`;

// A dark backdrop so a logo of any background (the default is white-on-black)
// reads clearly in the preview, whatever the admin's light surface.
export const LogoPreviewStyled = styled.div`
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 20px;
	border: 1px solid var(--adm-line);
	border-radius: var(--adm-r);
	background: #111418;

	img {
		display: block;
		width: auto;
		max-width: 100%;
		max-height: 72px;
	}
`;

export const PasskeyListStyled = styled.ul`
	list-style: none;
	margin: 0;
	padding: 0;
	display: grid;
	gap: 8px;

	li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--adm-gap);
		border: 1px solid var(--adm-line);
		border-radius: var(--adm-r-sm);
		padding: 12px 16px;
	}
	li span {
		font-size: 14px;
		color: var(--adm-ink-3);
	}
	strong {
		display: block;
		font-size: 16px;
		font-weight: 650;
		color: var(--adm-ink);
	}
`;
