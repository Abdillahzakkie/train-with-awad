"use client";
import styled from "styled-components";

// Two across from tablet up; one shared shape so a mixed set lines up.
export const PhotosStyled = styled.div`
	display: grid;
	grid-template-columns: 1fr;
	gap: var(--tw-gap);

	img,
	video {
		width: 100%;
		aspect-ratio: 1125 / 681;
		border-radius: var(--tw-radius);
		object-fit: cover;
	}

	@media (min-width: 768px) {
		grid-template-columns: repeat(2, 1fr);
	}
`;
