import type { Metadata } from "next";
import AdminZonesWrapper from "@/libs/AdminZonesWrapper";
import { getCoachingPackages } from "@/server/data";

export const metadata: Metadata = {
	title: "Pricing zones — Admin",
};

export default async function AdminZonesPage() {
	return <AdminZonesWrapper packages={await getCoachingPackages()} />;
}
