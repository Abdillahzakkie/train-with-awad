import type { Metadata, Viewport } from "next";
import StyledComponentsRegistry from "@/components/StyledComponentsRegistry";
import { SITE_URL } from "@/constants/site";
import { GlobalStyle, TW_BG } from "@/styles";

const DESCRIPTION = "Fitness coach and personal trainer. Online and in Northampton.";

export const metadata: Metadata = {
	metadataBase: new URL(SITE_URL),
	title: { default: "TrainwithAwad", template: "%s | TrainwithAwad" },
	description: DESCRIPTION,
	openGraph: { type: "website", siteName: "TrainwithAwad", url: SITE_URL, description: DESCRIPTION },
};

export const viewport: Viewport = {
	themeColor: TW_BG,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en">
			<body>
				<StyledComponentsRegistry>
					<GlobalStyle />
					{children}
				</StyledComponentsRegistry>
			</body>
		</html>
	);
}
