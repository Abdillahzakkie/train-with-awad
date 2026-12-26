import type { ComponentPropsWithoutRef, ReactNode } from "react";
import Media from "@/components/Media";
import {
	EyebrowStyled,
	HeroActionsStyled,
	HeroInnerStyled,
	HeroMediaStyled,
	HeroTitleStyled,
	LedeStyled,
} from "./styled";

interface IHeroProps extends Omit<ComponentPropsWithoutRef<"section">, "title"> {
	eyebrow?: ReactNode;
	title: ReactNode;
	lede?: ReactNode;
	center?: boolean;
	// The image or video under the button; none, no plate.
	image?: string;
	imageAlt?: string;
	// The primary call to action — pass a Button.
	children?: ReactNode;
}

export default function Hero({ eyebrow, title, lede, center, image, imageAlt = "", children, ...rest }: IHeroProps) {
	return (
		<section {...rest}>
			<HeroInnerStyled $center={center}>
				{eyebrow && <EyebrowStyled>{eyebrow}</EyebrowStyled>}
				<HeroTitleStyled>{title}</HeroTitleStyled>
				{lede && <LedeStyled>{lede}</LedeStyled>}
				{children && <HeroActionsStyled>{children}</HeroActionsStyled>}
				{image && (
					<HeroMediaStyled>
						<Media src={image} alt={imageAlt} />
					</HeroMediaStyled>
				)}
			</HeroInnerStyled>
		</section>
	);
}
