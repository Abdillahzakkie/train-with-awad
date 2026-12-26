"use client";

import styled, { css } from "styled-components";

export type TAdminVariant = "primary" | "secondary" | "danger";
export type TAdminSize = "md" | "lg" | "icon";
export type TTone = "ok" | "warn" | "danger" | "info" | "idle";

const VARIANTS: Record<TAdminVariant, ReturnType<typeof css>> = {
	primary: css`
		background: var(--adm-pri-bg);
		color: var(--adm-pri-fg);
		border-color: var(--adm-pri-bg);
	`,
	secondary: css`
		background: var(--adm-surface);
		color: var(--adm-ink);
		border-color: var(--adm-line-2);
	`,
	danger: css`
		background: var(--adm-danger);
		color: var(--adm-danger-fg);
		border-color: var(--adm-danger);
	`,
};

export const AdminButtonStyled = styled.button<{
	$variant: TAdminVariant;
	$size: TAdminSize;
	$block?: boolean;
}>`
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 8px;
	height: ${({ $size }) => ($size === "lg" ? "var(--adm-ctl-h-lg)" : "var(--adm-ctl-h)")};
	min-height: 44px;
	${({ $size }) => $size === "icon" && "width: 44px;"}
	padding: 0 ${({ $size }) => ({ lg: "28px", md: "18px", icon: "0" })[$size]};
	flex: none;
	border: 1px solid var(--adm-line-2);
	border-radius: var(--adm-r-sm);
	font: inherit;
	font-size: ${({ $size }) => ($size === "lg" ? "17px" : "15px")};
	font-weight: 650;
	white-space: nowrap;
	text-decoration: none;
	cursor: pointer;
	${({ $variant }) => VARIANTS[$variant]}
	${({ $block }) =>
		$block &&
		css`
			width: 100%;
		`}

	&:hover:not(:disabled) {
		filter: brightness(0.96);
	}
	&:disabled {
		opacity: 0.55;
		cursor: not-allowed;
	}
	&:focus-visible {
		outline: none;
		box-shadow: var(--adm-focus);
	}
`;

export const PageHeaderStyled = styled.header`
	display: flex;
	align-items: flex-start;
	gap: 16px;

	h1 {
		margin: 0;
		font-size: 26px;
		font-weight: 700;
		letter-spacing: -0.01em;
		color: var(--adm-ink);
	}
	p {
		margin: 6px 0 0;
		max-width: 64ch;
		font-size: 15px;
		color: var(--adm-ink-3);
		line-height: 1.5;
	}
	p a {
		color: var(--adm-accent-strong);
		font-weight: 600;
	}
	.actions {
		margin-left: auto;
		display: flex;
		align-items: center;
		gap: 10px;
		flex: none;
	}

	@media (max-width: 640px) {
		flex-wrap: wrap;
		.actions {
			margin-left: 0;
			width: 100%;
		}
	}
`;

export const FieldStyled = styled.div`
	display: flex;
	flex-direction: column;
	gap: 8px;


	label {
		font-size: 15px;
		font-weight: 650;
		color: var(--adm-ink-2);
	}
	.req {
		color: var(--adm-accent);
		margin-left: 2px;
	}
	.hint {
		font-size: 14px;
		color: var(--adm-ink-3);
		line-height: 1.4;
	}
	.err {
		font-size: 14px;
		font-weight: 600;
		color: var(--adm-danger);
	}
`;

const controlBase = css`
	width: 100%;
	min-height: var(--adm-ctl-h);
	border: 1px solid var(--adm-line-2);
	border-radius: var(--adm-r-sm);
	background: var(--adm-surface);
	color: var(--adm-ink);
	font: inherit;
	font-size: 16px;
	padding: 0 14px;

	&::placeholder {
		color: var(--adm-ink-3);
	}
	&:focus,
	&:focus-visible {
		outline: none;
		border-color: var(--adm-accent);
		box-shadow: var(--adm-focus);
	}
	&:disabled {
		background: var(--adm-surface-2);
		color: var(--adm-ink-3);
	}
`;

export const AdminInputStyled = styled.input`
	${controlBase}
	height: var(--adm-ctl-h);
`;

export const AdminTextareaStyled = styled.textarea`
	${controlBase}
	min-height: 120px;
	padding: 12px 14px;
	line-height: 1.5;
	resize: vertical;
`;

// The admin frame: rail beside the page on desktop, stacked under the top bar on
// a phone (where the rail becomes a drawer, out of flow).
export const AdminShellStyled = styled.div`
	display: flex;
	min-height: 100vh;
	align-items: stretch;

	@media (max-width: 820px) {
		flex-direction: column;
	}
`;

// The admin main area and its padded inner column. The inner
// keeps content off the top edge and within a readable width, so a page header's
// action never jams the viewport corner (design/mockups 03-admin). The page
// itself scrolls, so the save bar can stick to the bottom of the screen.
export const AdminMainStyled = styled.main`
	flex: 1;
	min-width: 0;
`;

export const AdminInnerStyled = styled.div`
	max-width: 1120px;
	padding: 40px 48px 56px;
	display: flex;
	flex-direction: column;
	gap: 24px;

	@media (max-width: 640px) {
		padding: 24px 16px 40px;
	}
`;

// One record per row: picture, name and detail, then its controls. On a phone the
// controls drop under the name.
export const RowsStyled = styled.ul`
	list-style: none;
	margin: 0;
	padding: 0;
	border: 1px solid var(--adm-line);
	border-radius: var(--adm-r);
	background: var(--adm-surface);
	box-shadow: var(--adm-shadow);

	> li {
		display: flex;
		align-items: center;
		gap: 16px;
		padding: 14px 20px;
	}
	> li + li {
		border-top: 1px solid var(--adm-line);
	}
	.thumb {
		width: 48px;
		height: 60px;
		flex: none;
		overflow: hidden;
		border-radius: 6px;
		background: var(--adm-surface-2);
	}
	.thumb img,
	.thumb video {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.main {
		flex: 1;
		min-width: 0;
		padding: 4px 0;
		border: 0;
		background: none;
		font: inherit;
		text-align: left;
		color: var(--adm-ink-3);
		border-radius: 6px;
	}
	button.main {
		cursor: pointer;
	}
	button.main:hover .title {
		text-decoration: underline;
	}
	.main:focus-visible {
		outline: none;
		box-shadow: var(--adm-focus);
	}
	.title {
		display: block;
		font-size: 16px;
		font-weight: 650;
		color: var(--adm-ink);
		overflow-wrap: anywhere;
	}
	.meta {
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		overflow: hidden;
		margin-top: 3px;
		font-size: 14px;
		line-height: 1.45;
		overflow-wrap: anywhere;
	}
	.warn {
		color: var(--adm-warn);
		font-weight: 650;
	}
	.controls {
		display: flex;
		align-items: center;
		gap: 8px;
		flex: none;
	}
	.state {
		width: 160px;
		margin-right: 8px;
	}
	.role {
		width: 140px;
	}

	@media (max-width: 900px) {
		> li {
			flex-wrap: wrap;
			gap: 10px 14px;
			padding: 14px 16px;
		}
		.controls {
			width: 100%;
			flex-wrap: wrap;
		}
		/* The switch on its own line, the buttons together under it. */
		.state {
			width: 100%;
			margin: 0;
		}
	}
`;

export const TabsStyled = styled.fieldset`
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
	margin: 0;
	padding: 0;
	border: 0;

	button {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		min-height: 44px;
		padding: 0 16px;
		border: 1px solid var(--adm-line);
		border-radius: var(--adm-r-pill);
		background: var(--adm-surface);
		font: inherit;
		font-size: 15px;
		font-weight: 600;
		color: var(--adm-ink-2);
		cursor: pointer;
	}
	button[aria-pressed="true"] {
		border-color: var(--adm-pri-bg);
		background: var(--adm-pri-bg);
		color: var(--adm-pri-fg);
	}
	button:focus-visible {
		outline: none;
		box-shadow: var(--adm-focus);
	}
	span {
		font-variant-numeric: tabular-nums;
		opacity: 0.75;
	}
`;

export const SaveBarStyled = styled.div`
	position: sticky;
	bottom: 16px;
	z-index: 30;
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 10px;
	padding: 12px 12px 12px 20px;
	border: 1px solid var(--adm-line);
	border-radius: var(--adm-r);
	background: var(--adm-surface);
	box-shadow: var(--adm-shadow-lift);

	strong {
		margin-right: auto;
		font-size: 15px;
		font-weight: 650;
	}
`;

export const ToastStyled = styled.div`
	position: fixed;
	left: 0;
	right: 0;
	bottom: 24px;
	z-index: 70;
	display: flex;
	justify-content: center;
	padding: 0 16px;
	pointer-events: none;

	> div {
		display: flex;
		align-items: center;
		gap: 12px;
		max-width: 560px;
		padding: 12px 10px 12px 20px;
		border-radius: var(--adm-r-sm);
		background: var(--adm-pri-bg);
		color: var(--adm-pri-fg);
		font-size: 15px;
		font-weight: 600;
		line-height: 1.4;
		box-shadow: var(--adm-shadow-lift);
		pointer-events: auto;
	}
	> div[data-tone="danger"] {
		background: var(--adm-danger);
		color: var(--adm-danger-fg);
	}
	button {
		width: 36px;
		height: 36px;
		flex: none;
		border: 0;
		border-radius: 8px;
		background: none;
		color: inherit;
		font: inherit;
		font-size: 22px;
		cursor: pointer;
	}
`;

const TONE: Record<TTone, ReturnType<typeof css>> = {
	ok: css`
		color: var(--adm-ok);
		background: var(--adm-ok-bg);
	`,
	warn: css`
		color: var(--adm-warn);
		background: var(--adm-warn-bg);
	`,
	danger: css`
		color: var(--adm-danger);
		background: var(--adm-danger-bg);
	`,
	info: css`
		color: var(--adm-info);
		background: var(--adm-info-bg);
	`,
	idle: css`
		color: var(--adm-ink-3);
		background: var(--adm-idle-bg);
	`,
};

export const BadgeStyled = styled.span<{ $tone: TTone }>`
	display: inline-flex;
	align-items: center;
	gap: 6px;
	padding: 4px 12px;
	border-radius: var(--adm-r-pill);
	font-size: 14px;
	font-weight: 650;
	white-space: nowrap;
	${({ $tone }) => TONE[$tone]}

	&::before {
		content: "";
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: currentColor;
		flex: none;
	}
`;

export const NoticeStyled = styled.div<{ $tone: TTone }>`
	display: flex;
	align-items: flex-start;
	gap: 10px;
	padding: 14px 16px;
	border-radius: var(--adm-r-sm);
	border-left: 4px solid currentColor;
	font-size: 15px;
	line-height: 1.45;
	${({ $tone }) => TONE[$tone]}

	.notice-body {
		flex: 1;
		color: var(--adm-ink);
	}
	a {
		font-weight: 650;
		color: inherit;
	}
	.notice-dismiss {
		border: 0;
		background: none;
		color: currentColor;
		font: inherit;
		font-weight: 700;
		cursor: pointer;
		padding: 0 4px;
	}
`;

export const EmptyStyled = styled.div`
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 12px;
	padding: 64px 24px;
	text-align: center;
	border: 1px solid var(--adm-line);
	border-radius: var(--adm-r);
	background: var(--adm-surface);

	.eglyph {
		display: grid;
		place-items: center;
		width: 56px;
		height: 56px;
		border-radius: 16px;
		background: color-mix(in srgb, var(--adm-accent) 14%, transparent);
		border: 1px solid color-mix(in srgb, var(--adm-accent) 32%, transparent);
		color: var(--adm-accent);
	}
	.eglyph svg {
		width: 28px;
		height: 28px;
	}
	h2 {
		margin: 0;
		font-size: 19px;
		font-weight: 700;
		color: var(--adm-ink);
	}
	p {
		margin: 0;
		max-width: 44ch;
		font-size: 15px;
		color: var(--adm-ink-3);
		line-height: 1.5;
	}
	.ebtn {
		margin-top: 8px;
	}
`;

export const ToggleRowStyled = styled.div`
	display: flex;
	align-items: center;
	gap: 14px;

	.tlabel {
		font-size: 16px;
		font-weight: 600;
		color: var(--adm-ink-2);
	}
	.controls & .tlabel {
		font-size: 15px;
		white-space: nowrap;
	}
	.switch {
		margin-left: auto;
		width: 52px;
		height: 30px;
		border-radius: var(--adm-r-pill);
		border: 0;
		background: var(--adm-line-2);
		position: relative;
		cursor: pointer;
		flex: none;
	}
	.switch::after {
		content: "";
		position: absolute;
		top: 3px;
		left: 3px;
		width: 24px;
		height: 24px;
		border-radius: 50%;
		background: var(--adm-surface);
		box-shadow: var(--adm-knob-shadow);
		transition: left 0.15s ease;
	}
	.switch[data-on="true"] {
		background: var(--adm-accent);
	}
	.switch[data-on="true"]::after {
		left: 25px;
	}
	.switch:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
	.switch:focus-visible {
		outline: none;
		box-shadow: var(--adm-focus);
	}
`;

export const DialogStyled = styled.dialog<{ $small?: boolean }>`
	width: ${({ $small }) => ($small ? "460px" : "760px")};
	max-width: calc(100vw - 32px);
	max-height: calc(100dvh - 48px);
	padding: 0;
	overflow: hidden;
	border: 1px solid var(--adm-line);
	border-radius: var(--adm-r-lg);
	background: var(--adm-surface);
	color: var(--adm-ink);
	box-shadow: var(--adm-shadow-lift);

	&::backdrop {
		background: rgba(18, 23, 34, 0.5);
	}
	/* The title and the buttons stay put; only the middle scrolls. */
	> form {
		display: flex;
		flex-direction: column;
		max-height: calc(100dvh - 50px);
	}
	header {
		display: flex;
		align-items: center;
		gap: 16px;
		padding: 18px 16px 18px 28px;
		border-bottom: 1px solid var(--adm-line);
	}
	h2 {
		flex: 1;
		margin: 0;
		font-size: 20px;
		font-weight: 700;
		outline: none;
		overflow-wrap: anywhere;
	}
	.close {
		width: 44px;
		height: 44px;
		flex: none;
		border: 0;
		border-radius: var(--adm-r-sm);
		background: none;
		font: inherit;
		font-size: 26px;
		line-height: 1;
		color: var(--adm-ink-2);
		cursor: pointer;
	}
	.close:hover {
		background: var(--adm-surface-2);
	}
	.close:focus-visible {
		outline: none;
		box-shadow: var(--adm-focus);
	}
	.dialog-body {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		overscroll-behavior: contain;
		padding: 24px 28px;
	}
	.fields {
		display: grid;
		gap: 20px;
	}
	.fields > .err {
		font-size: 14px;
		font-weight: 600;
		color: var(--adm-danger);
	}
	.dialog-body > * + * {
		margin-top: 20px;
	}
	p {
		margin: 0;
		font-size: 15px;
		line-height: 1.55;
		color: var(--adm-ink-2);
	}
	footer {
		display: grid;
		gap: 12px;
		padding: 16px 28px;
		border-top: 1px solid var(--adm-line);
	}
	.dialog-actions {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		flex-wrap: wrap;
		gap: 10px;
	}
	.dialog-actions span {
		margin-right: auto;
		font-weight: 650;
	}

	@media (max-width: 640px) {
		header {
			padding: 12px 8px 12px 18px;
		}
		.dialog-body {
			padding: 18px;
		}
		footer {
			padding: 12px 18px;
		}
	}
`;

// Two short fields side by side where there is room.
export const PairStyled = styled.div`
	display: grid;
	gap: 20px;

	@media (min-width: 640px) {
		grid-template-columns: 1fr 1fr;
	}
`;
