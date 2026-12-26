import type { Metadata } from "next";
import AdminPlansWrapper from "@/libs/AdminPlansWrapper";
import { isSectionHidden } from "@/server/data";

export const metadata: Metadata = {
	title: "Coaching plans — Admin",
};

export default async function AdminPlansPage() {
	return <AdminPlansWrapper sectionHidden={await isSectionHidden("home", "plans")} />;
}
