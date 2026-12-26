"use client";
import styled from "styled-components";

export const RegionsStyled = styled.nav`
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 4px 16px;
	font-size: var(--tw-fs-sm);
	color: var(--tw-text-2);

	a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}
	a[aria-current] {
		color: var(--tw-text);
		font-weight: 700;
		text-decoration: none;
	}
`;
