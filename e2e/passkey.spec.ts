import { expect, test } from "@playwright/test";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

const EMAIL = "passkey@example.com";
const PASSWORD = "e2e-only-password";

// In the throwaway database, which global teardown drops.
test.beforeAll(async () => {
	const db = await mongoose.createConnection("mongodb://127.0.0.1:27018/train-with-awad-e2e").asPromise();
	await db.collection("adminusers").deleteMany({ email: EMAIL });
	await db.collection("adminusers").insertOne({
		email: EMAIL,
		name: "Passkey Tester",
		passwordHash: await bcrypt.hash(PASSWORD, 4),
		status: "active",
	});
	await db.close();
});

test("a passkey added in Settings signs you in", async ({ page }) => {
	const devtools = await page.context().newCDPSession(page);
	await devtools.send("WebAuthn.enable");
	await devtools.send("WebAuthn.addVirtualAuthenticator", {
		options: {
			protocol: "ctap2",
			transport: "internal",
			hasResidentKey: true,
			hasUserVerification: true,
			isUserVerified: true,
		},
	});

	await page.goto("/signin?next=/admin/settings");
	await page.getByLabel(/^email/i).fill(EMAIL);
	await page.getByLabel(/^password/i).fill(PASSWORD);
	await page.getByRole("button", { name: "Sign in", exact: true }).click();
	await page.getByRole("button", { name: "Add this device" }).click();
	await expect(page.getByText(/^Passkey added/)).toBeVisible();

	await page.getByRole("button", { name: "Sign out" }).click();
	await page.getByRole("button", { name: "Sign in with a passkey" }).click();
	await expect(page).toHaveURL(/\/admin$/);

	await page.goto("/admin/settings");
	await page
		.getByRole("button", { name: /^Remove Chrome/ })
		.first()
		.click();
	await page.getByRole("button", { name: "Remove", exact: true }).click();
	await expect(page.getByText("Passkey removed.")).toBeVisible();
});
