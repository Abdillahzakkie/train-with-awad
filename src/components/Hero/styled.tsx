"use client";
import styled, { css } from "styled-components";

export const HeroInnerStyled = styled.div<{ $center?: boolean }>`
	display: flex;
	flex-direction: column;
	gap: 18px;
	width: 100%;
	max-width: var(--tw-maxw);
	margin: 0 auto;
	padding: calc(var(--tw-pad) * 2) var(--tw-pad);
	${({ $center }) =>
		$center &&
		css`
			text-align: center;
			align-items: center;
		`}
`;

export const EyebrowStyled = styled.span`
	font-size: var(--tw-fs-sm);
	font-weight: 700;
	letter-spacing: 0.08em;
	text-transform: uppercase;
	color: var(--tw-accent);
`;

export const HeroTitleStyled = styled.h1`
	margin: 0;
	font-size: var(--tw-fs-xl);
	font-weight: 800;
	line-height: 1.1;
	letter-spacing: -0.02em;
`;

export const LedeStyled = styled.p`
	margin: 0;
	max-width: 52ch;
	font-size: var(--tw-fs-lg);
	color: var(--tw-text-2);
	line-height: 1.45;
`;

export const HeroActionsStyled = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: 12px;
	margin-top: 4px;
`;

// Under the button. The height cap keeps a portrait photo or video from filling
// the page.
export const HeroMediaStyled = styled.div`
	/* The centred hero shrinks its children; the media still spans it. */
	width: 100%;
	margin-top: 6px;

	img,
	video {
		width: 100%;
		max-height: 560px;
		border-radius: var(--tw-radius);
		object-fit: cover;
		object-position: center 30%;
	}
	/* Holds a widescreen shape until the video's own is known, so the page does not
	   jump. Tall enough for a full-width widescreen video without side bars. */
	video {
		height: auto;
		aspect-ratio: auto 16 / 9;
		max-height: 640px;
	}
`;
