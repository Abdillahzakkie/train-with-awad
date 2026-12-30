import { expect, it } from "vitest";
import { whatsappLink } from "./whatsapp";

it.each([
	["+44 7700 900123", "https://wa.me/447700900123"],
	["07700 900123", "https://wa.me/447700900123"],
	["+44 (0)7700 900123", "https://wa.me/447700900123"],
	["0033 6 12 34 56 78", "https://wa.me/33612345678"],
	["+234 803 123 4567", "https://wa.me/2348031234567"],
	["12345", undefined],
	["@awad", undefined],
	["", undefined],
	[undefined, undefined],
])("links %s to %s", (typed, link) => {
	expect(whatsappLink(typed)).toBe(link);
});
