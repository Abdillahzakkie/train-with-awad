import type { Metadata } from "next";
import AdminSignInWrapper from "@/libs/AdminSignInWrapper";
import { AdminGlobalStyle } from "@/libs/adminTheme";
import { getSettings } from "@/server/services/settings";

// Read the logo and favicon on each visit, not once at build.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
	title: "Sign in — Admin",
};

export default async function SignInPage() {
	const { logoUrl } = await getSettings();
	return (
		<>
			<AdminGlobalStyle />
			<AdminSignInWrapper logoUrl={logoUrl} />
		</>
	);
}
