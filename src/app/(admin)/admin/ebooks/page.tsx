import type { Metadata } from "next";
import AdminEbooksWrapper from "@/libs/AdminEbooksWrapper";
import { isSectionHidden } from "@/server/data";

export const metadata: Metadata = {
	title: "Ebooks — Admin",
};

export default async function AdminEbooksPage() {
	return <AdminEbooksWrapper sectionHidden={await isSectionHidden("ebooks", "ebookList")} />;
}
