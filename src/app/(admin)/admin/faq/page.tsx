import type { Metadata } from "next";
import AdminFaqWrapper from "@/libs/AdminFaqWrapper";
import { isSectionHidden } from "@/server/data";

export const metadata: Metadata = {
	title: "FAQ — Admin",
};

export default async function AdminFaqPage() {
	return <AdminFaqWrapper sectionHidden={await isSectionHidden("faq", "faqList")} />;
}
