import { expect, test } from "@playwright/test";

// Every public route renders with a 200 and a visible heading.
const ROUTES = [
	"/",
	"/about",
	"/online-coaching",
	"/in-person-coaching",
	"/ebooks",
	"/results",
	"/faq",
	"/apply",
	"/checkin",
	"/privacy",
	"/terms",
	"/in-person-terms",
];

for (const route of ROUTES) {
	test(`renders ${route}`, async ({ page }) => {
		const response = await page.goto(route);
		expect(response?.status(), `status for ${route}`).toBeLessThan(400);
		await expect(page.locator("h1").first()).toBeVisible();
	});
}

test("a 404 route renders the not-found page", async ({ page }) => {
	const response = await page.goto("/no-such-page");
	expect(response?.status()).toBe(404);
});

const REDIRECTS = {
	"/contact": "/apply",
	"/testimonials": "/results",
	"/legal": "/privacy",
	"/privacy.html": "/privacy",
	"/terms.html": "/terms",
	"/checkin.html": "/checkin",
};

for (const [from, to] of Object.entries(REDIRECTS)) {
	test(`${from} leads to ${to}`, async ({ page }) => {
		await page.goto(from);
		expect(new URL(page.url()).pathname).toBe(to);
	});
}

test("the site is hidden from search engines", async ({ request }) => {
	expect((await request.get("/")).headers()["x-robots-tag"]).toContain("noindex");
});

test("a package button leads to an application that sends", async ({ page }) => {
	await page.goto("/online-coaching");
	await page.getByRole("link", { name: "Apply for coaching, 4 months" }).click();
	const next = page.getByRole("button", { name: "Next", exact: true });
	const long = (label: RegExp, value: string) => page.getByLabel(label).fill(value);

	// An empty step does not advance, and says why.
	await next.click();
	await expect(page.getByRole("alert").first()).toBeVisible();

	await long(/full name/i, "E2E Tester");
	await long(/^age/i, "28");
	await long(/^email/i, "e2e@example.com");
	await long(/instagram or tiktok/i, "@e2e");
	await long(/city and country/i, "Northampton, UK");
	await next.click();

	await page.getByLabel("Get fit and in shape").check();
	await long(/why is this important/i, "Health");
	await long(/what has stopped you/i, "Time");
	await long(/what result would make you proud/i, "Ten pull-ups");
	await next.click();

	await page.getByLabel("3–12 months").check();
	await page.getByLabel("3", { exact: true }).check();
	await page.getByLabel("Commercial gym").check();
	await long(/any injuries/i, "None");
	await next.click();

	await long(/typical working hours/i, "Office, 9 to 5");
	await page.getByLabel("7–8").check();
	await page.getByLabel("Halal").check();
	await long(/what you eat on a normal day/i, "Rice and chicken");
	await next.click();

	for (const no of await page.getByLabel("No", { exact: true }).all()) await no.check();
	await page.getByLabel(/using my health answers/i).check();
	await next.click();

	await expect(page.getByLabel("4 months, £396")).toBeChecked();
	await page.getByLabel("Yes, I’m ready").check();
	await page.getByLabel("9", { exact: true }).check();
	await page.getByLabel("January group (4 Jan)").check();
	await page.getByLabel(/agree to be contacted/i).check();
	await page.getByRole("button", { name: "Send application" }).click();
	await expect(page.getByText("Application sent.")).toBeVisible({ timeout: 15_000 });
});

test("a client's weekly check-in sends", async ({ page }) => {
	await page.goto("/checkin");
	const send = page.getByRole("button", { name: "Send check-in" });
	const answer = (label: RegExp, value: string) => page.getByLabel(label).fill(value);
	const pick = (question: RegExp, option: string) =>
		page.getByRole("group", { name: question }).getByLabel(option, { exact: true }).check();

	// Sending it empty says what is missing and goes to the first question.
	await send.click();
	await expect(page.getByText(/Some answers are missing/)).toBeVisible();
	await expect(page.getByLabel(/full name/i)).toBeFocused();

	await answer(/full name/i, "E2E Client");
	await answer(/your email/i, "e2e@example.com");
	await answer(/morning weight/i, "82,5");
	await pick(/progress photos/i, "Not this week");
	await pick(/planned sessions/i, "4");
	await pick(/training feel/i, "4");
	await answer(/pain, niggles/i, "None");
	await pick(/protein target/i, "6");
	await pick(/calorie target/i, "5");
	await pick(/hunger/i, "3");
	await answer(/hardest meal/i, "Friday night");
	await pick(/average sleep/i, "7–8 h");
	await pick(/energy/i, "4");
	await pick(/stress/i, "2");
	await answer(/biggest win/i, "New squat best");
	await answer(/got in the way/i, "Work");
	await pick(/confident/i, "9");
	await send.click();
	await expect(page.getByText("Check-in sent.")).toBeVisible({ timeout: 15_000 });
});
