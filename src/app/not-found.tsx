import type { Metadata } from "next";
import { Button, Empty, Section } from "@/components";

export const metadata: Metadata = {
	title: "Page not found",
};

export default function NotFound() {
	return (
		<Section>
			<Empty
				title="You’ve taken a wrong turn."
				description="This page doesn’t exist. Let’s get you back on track."
			>
				<Button as="a" href="/" variant="primary">
					Take me home
				</Button>
			</Empty>
		</Section>
	);
}
