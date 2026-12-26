import { describe, expect, it } from "vitest";
import { COUNTRY_CODES, EU_CODES, hasAllPrices, type IPriceZone, pickZone, zonePackages } from "@/content/zones";

const zone = (name: string, patch: Partial<IPriceZone> = {}): IPriceZone => ({
	name,
	countries: [],
	prices: [],
	payNote: "",
	cardPrice: "",
	cardText: "",
	...patch,
});
const europe = zone("Europe", { countries: ["FR", "IE"] });
const africa = zone("Africa", { countries: ["NG"] });

describe("pickZone", () => {
	it.each([
		["the visitor's country", undefined, "FR", "Europe"],
		["a lower-case country", undefined, "ng", "Africa"],
		["no zone for a country in none", undefined, "GB", undefined],
		["no zone when the country is unknown", undefined, null, undefined],
		["the visitor's pick over their country", "Africa", "FR", "Africa"],
		["the page's own prices when picked", "default", "FR", undefined],
		["the country when the pick no longer exists", "Gone", "FR", "Europe"],
	])("uses %s", (_label, chosen, country, expected) => {
		expect(pickZone([europe, africa], chosen, country)?.name).toBe(expected);
	});
});

describe("package prices", () => {
	const packages = [
		{ name: "3 months", price: "£297", note: "£99 a month", ctaLabel: "Apply" },
		{ name: "4 months", price: "£396", note: "£99 a month", ctaLabel: "Apply" },
	];

	it("leaves the page's prices alone without a zone", () => {
		expect(zonePackages(packages)).toEqual(packages);
	});

	it("swaps the price and small text together, and keeps both where the zone has no price", () => {
		const priced = zonePackages(
			packages,
			zone("Europe", {
				prices: [
					{ name: "4 months", price: "", note: "ignored" },
					{ name: "3 months", price: "€349", note: "" },
				],
			}),
		);
		expect(priced.map(({ price, note }) => [price, note])).toEqual([
			["€349", ""],
			["£396", "£99 a month"],
		]);
	});

	it("spots a package the zone has no price for", () => {
		const prices = [{ name: "3 months", price: "€349", note: "" }];
		expect(hasAllPrices(packages, { prices })).toBe(false);
		expect(hasAllPrices(packages.slice(0, 1), { prices })).toBe(true);
	});
});

it("lists each country once and knows every EU code", () => {
	expect(COUNTRY_CODES).toHaveLength(249);
	expect(new Set(COUNTRY_CODES).size).toBe(249);
	expect(EU_CODES).toHaveLength(27);
	expect(EU_CODES.every((code) => COUNTRY_CODES.includes(code))).toBe(true);
});
