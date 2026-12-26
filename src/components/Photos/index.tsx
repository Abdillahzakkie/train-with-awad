import Media from "@/components/Media";
import { PhotosStyled } from "./styled";

export interface IPhoto {
	image: string;
	alt: string;
}

export default function Photos({ photos }: { photos: IPhoto[] }) {
	return (
		<PhotosStyled>
			{photos.map((photo) => (
				<Media key={photo.image} src={photo.image} alt={photo.alt} />
			))}
		</PhotosStyled>
	);
}
