"use client";

import styled from "styled-components";

export const DropStyled = styled.div`
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 12px 18px;
	padding: 20px;
	border: 2px dashed var(--adm-line-2);
	border-radius: var(--adm-r);
	background: var(--adm-surface);

	&[data-over="true"] {
		border-color: var(--adm-accent);
		background: var(--adm-accent-wash);
	}
	p {
		margin: 0;
		font-size: 15px;
		color: var(--adm-ink-3);
	}
`;

export const MediaGridStyled = styled.ul`
	list-style: none;
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(min(100%, 200px), 1fr));
	gap: 16px;
	margin: 0;
	padding: 0;

	li {
		display: flex;
		flex-direction: column;
		min-width: 0;
		padding: 12px;
		border: 1px solid var(--adm-line);
		border-radius: var(--adm-r);
		background: var(--adm-surface);
	}
	img,
	video {
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: 8px;
		background: var(--adm-surface-2);
	}
	.name {
		margin-top: 10px;
		overflow: hidden;
		font-size: 15px;
		font-weight: 600;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.size {
		font-size: 14px;
		color: var(--adm-ink-3);
	}
	.actions {
		display: flex;
		gap: 6px;
		margin-top: 12px;
	}
	/* The link button takes the room; rename and delete keep their size. */
	.actions > :first-child {
		flex: 1 1 auto;
		padding: 0 8px;
	}
`;
