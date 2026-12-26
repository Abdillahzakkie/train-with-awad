// The ebook record, and the Payhip page and cover for each published book. The
// catalogue itself lives in the database; these fill a book's buy link or cover
// when the admin has not set one.

export interface IEbook {
	slug: string;
	title: string;
	blurb: string;
	priceGBP: number;
	cover: string;
	buyUrl: string;
}

export const EBOOK_LINKS: Record<string, { buyUrl: string; cover: string }> = {
	"skinny-to-strong": { buyUrl: "https://payhip.com/b/EsJgq", cover: "/photos/cover-skinny-to-strong.jpg" },
	"ramadan-strong": { buyUrl: "https://payhip.com/b/wYOAr", cover: "/photos/cover-ramadan-strong.jpg" },
	"halal-muscle-kitchen": { buyUrl: "https://payhip.com/b/13B7H", cover: "/photos/cover-halal-muscle-kitchen.jpg" },
	"bulk-right": { buyUrl: "https://payhip.com/b/bD5c3", cover: "/photos/cover-bulk-right.jpg" },
	"winter-arc-starter": { buyUrl: "https://payhip.com/b/8mBMO", cover: "/photos/cover-winter-arc-starter.jpg" },
};

export function ebookPrice(priceGBP: number): string {
	return priceGBP === 0 ? "Free" : `£${priceGBP.toFixed(2)}`;
}
