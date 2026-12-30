import type { Metadata } from "next";
import AdminCheckinsWrapper from "@/libs/AdminCheckinsWrapper";

export const metadata: Metadata = {
	title: "Check-ins — Admin",
};

interface IPageProps {
	searchParams: Promise<{ open?: string | string[] }>;
}

export default async function AdminCheckinsPage({ searchParams }: IPageProps) {
	const { open } = await searchParams;
	return <AdminCheckinsWrapper openId={typeof open === "string" ? open : undefined} />;
}
