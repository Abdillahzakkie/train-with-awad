import type { Metadata } from "next";
import AdminLeadsWrapper from "@/libs/AdminLeadsWrapper";

export const metadata: Metadata = {
	title: "Enquiries — Admin",
};

interface IPageProps {
	searchParams: Promise<{ open?: string | string[] }>;
}

export default async function AdminLeadsPage({ searchParams }: IPageProps) {
	const { open } = await searchParams;
	return <AdminLeadsWrapper openId={typeof open === "string" ? open : undefined} />;
}
