import type { IPackage } from "@/types";

export interface IZonePrice {
	name: string;
	price: string;
	note: string;
}

// A set of countries that sees its own online coaching prices. A visitor from a
// country in no zone sees the prices saved on the online coaching page.
export interface IPriceZone {
	name: string;
	countries: string[];
	// By package name, so reordering the packages never moves a price. A package
	// with no price here keeps the page's own price and small text.
	prices: IZonePrice[];
	payNote: string;
	// The online coaching card on the home page; blank keeps the card's own words.
	cardPrice: string;
	cardText: string;
}

// The link value that picks the page's own prices over the detected country's.
export const DEFAULT_REGION = "default";

/** The zone to price for: the visitor's pick, or else the country they are in. */
export function pickZone<T extends IPriceZone>(zones: T[], chosen?: string, country?: string | null): T | undefined {
	if (chosen === DEFAULT_REGION) return undefined;
	return (
		zones.find((zone) => zone.name === chosen) ??
		zones.find((zone) => country && zone.countries.includes(country.toUpperCase()))
	);
}

/** The packages with a zone's prices in place of the page's own. */
export function zonePackages(packages: IPackage[], zone?: IPriceZone): IPackage[] {
	return packages.map((item) => {
		const own = zone?.prices.find((entry) => entry.name === item.name);
		return own?.price ? { ...item, price: own.price, note: own.note } : item;
	});
}

/** Whether every package on sale has a price in this zone. */
export function hasAllPrices(packages: IPackage[], zone: Pick<IPriceZone, "prices">): boolean {
	return packages.every((item) => !item.name || zone.prices.some((entry) => entry.name === item.name && entry.price));
}

// ISO 3166-1 alpha-2 codes, as the host reports a visitor's country.
export const COUNTRY_CODES =
	"AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW".split(
		" ",
	);

export const EU_CODES = "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE".split(" ");
