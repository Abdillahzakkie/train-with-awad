"use client";
import styled from "styled-components";

export const PreviewStyled = styled.div`
	img,
	video {
		max-width: min(100%, 320px);
		max-height: 220px;
		border: 1px solid var(--adm-line);
		border-radius: var(--adm-r-sm);
	}
`;

export const ActionsStyled = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
`;

export const LibraryStyled = styled.div`
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
	gap: 10px;
	max-height: 340px;
	overflow-y: auto;
	padding: 10px;
	border: 1px solid var(--adm-line);
	border-radius: var(--adm-r-sm);

	button {
		min-width: 0;
		padding: 6px;
		border: 1px solid var(--adm-line);
		border-radius: var(--adm-r-sm);
		background: var(--adm-surface);
		font: inherit;
		font-size: 13px;
		color: var(--adm-ink-2);
		cursor: pointer;
	}
	button[aria-pressed="true"] {
		border-color: var(--adm-accent);
		box-shadow: var(--adm-focus);
	}
	button:focus-visible {
		outline: none;
		box-shadow: var(--adm-focus);
	}
	img,
	video {
		width: 100%;
		aspect-ratio: 1;
		object-fit: cover;
		border-radius: 6px;
	}
	span {
		display: block;
		margin-top: 4px;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
`;
