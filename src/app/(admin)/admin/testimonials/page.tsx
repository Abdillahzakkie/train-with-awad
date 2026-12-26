import type { Metadata } from "next";
import AdminTestimonialsWrapper from "@/libs/AdminTestimonialsWrapper";
import { isSectionHidden } from "@/server/data";

export const metadata: Metadata = {
	title: "Testimonials — Admin",
};

export default async function AdminTestimonialsPage() {
	return <AdminTestimonialsWrapper sectionHidden={await isSectionHidden("testimonials", "quotes")} />;
}
