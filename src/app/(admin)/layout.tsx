import type { ReactNode } from "react";
import { AdminGlobalStyle } from "@/libs/adminTheme";
import { iconMetadata } from "@/server/services/settings";

export const generateMetadata = iconMetadata;

// The admin route group renders light and spacious, overriding the public dark
// theme. AdminGlobalStyle paints the whole surface; it covers both /signin and
// the authed /admin area.
export default function AdminGroupLayout({ children }: { children: ReactNode }) {
	return (
		<>
			<AdminGlobalStyle />
			{children}
		</>
	);
}
