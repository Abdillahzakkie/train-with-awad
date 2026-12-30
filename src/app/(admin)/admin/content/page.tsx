import type { Metadata } from "next";
import AdminContentWrapper from "@/libs/AdminContentWrapper";
import { getStoredContent } from "@/server/data";

export const metadata: Metadata = {
	title: "Pages — Admin",
	robots: { index: false },
};

interface IPageProps {
	searchParams: Promise<{ page?: string | string[] }>;
}

// Reads the current content server-side and hands it to the editor, so the page
// opens filled. Edits save back through PUT /api/admin/content.
export default async function AdminContentPage({ searchParams }: IPageProps) {
	const [{ data, version }, { page }] = await Promise.all([getStoredContent(), searchParams]);
	return (
		<AdminContentWrapper
			initial={data}
			initialVersion={version}
			startOn={typeof page === "string" ? page : undefined}
		/>
	);
}
