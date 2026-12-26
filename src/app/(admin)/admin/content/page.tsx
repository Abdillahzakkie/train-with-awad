import type { Metadata } from "next";
import AdminContentWrapper from "@/libs/AdminContentWrapper";
import { getSiteContent } from "@/server/data";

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
	const [content, { page }] = await Promise.all([getSiteContent(), searchParams]);
	return <AdminContentWrapper initial={content} startOn={typeof page === "string" ? page : undefined} />;
}
