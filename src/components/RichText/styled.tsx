"use client";
import styled from "styled-components";

export const RichTextStyled = styled.div`
	max-width: 68ch;
	line-height: 1.65;

	p,
	ul {
		margin: 0;
	}
	ul {
		padding-left: 20px;
	}
	li + li {
		margin-top: 6px;
	}
	* + p,
	* + ul {
		margin-top: 12px;
	}
	a {
		overflow-wrap: anywhere;
	}
`;
