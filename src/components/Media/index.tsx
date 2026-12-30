import type { CSSProperties } from "react";
import { mediaKind, videoPoster } from "@/constants/media";
import { VideoStyled } from "./styled";

interface IMediaProps {
	src: string;
	alt: string;
	// A preview inside a link or a tile: the first frame, with no player controls.
	still?: boolean;
	style?: CSSProperties;
}

// An image or a video, whichever the link is. Every admin-chosen asset renders
// through this, so any slot takes either.
export default function Media({ src, alt, still, style }: IMediaProps) {
	if (mediaKind(src) !== "video") return <img src={src} alt={alt} loading="lazy" style={style} />;
	const poster = videoPoster(src);
	return (
		<VideoStyled
			// Without a poster, the time fragment makes iOS paint a first frame instead
			// of a blank box.
			src={poster || src.includes("#") ? src : `${src}#t=0.1`}
			poster={poster}
			aria-label={alt || undefined}
			aria-hidden={still && !alt ? true : undefined}
			controls={!still}
			muted={still}
			playsInline
			preload={still && poster ? "none" : "metadata"}
			style={style}
		/>
	);
}
