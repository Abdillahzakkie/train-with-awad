import type { ComponentPropsWithoutRef, ReactNode } from "react";
import Media from "@/components/Media";
import { EBlurbStyled, EBodyStyled, EbookStyled, ECoverStyled, EFootStyled, ETitleStyled } from "./styled";

interface IEbookProps extends Omit<ComponentPropsWithoutRef<"div">, "title"> {
	title: ReactNode;
	blurb?: ReactNode;
	// The cover image or video URL. Decorative: the title sits beside it.
	cover?: string;
	// The footer row — a Price and a link or Button.
	children?: ReactNode;
}

export default function Ebook({ title, blurb, cover, children, ...rest }: IEbookProps) {
	return (
		<EbookStyled {...rest}>
			<ECoverStyled aria-hidden="true">{cover && <Media src={cover} alt="" still />}</ECoverStyled>
			<EBodyStyled>
				<ETitleStyled>{title}</ETitleStyled>
				{blurb && <EBlurbStyled>{blurb}</EBlurbStyled>}
				{children && <EFootStyled>{children}</EFootStyled>}
			</EBodyStyled>
		</EbookStyled>
	);
}
