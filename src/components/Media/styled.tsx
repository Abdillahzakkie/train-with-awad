"use client";
import styled from "styled-components";

// Contain, not cover: a phone video is tall, and cropping would cut the speaker.
// The doubled class outranks a parent's own img and video rules.
export const VideoStyled = styled.video`
	&& {
		display: block;
		max-width: 100%;
		object-fit: contain;
		background: #000;
	}
`;
