import { connectToDatabase } from "@/server/db/connect";
import { Checkin } from "@/server/models/Checkin";
import { Ebook } from "@/server/models/Ebook";
import { Faq } from "@/server/models/Faq";
import { Lead } from "@/server/models/Lead";
import { Plan } from "@/server/models/Plan";
import { Testimonial } from "@/server/models/Testimonial";
import { errorResponse, guard } from "../_guard";

// Dashboard tallies for any signed-in admin. Guarded on content:read as the
// least resource; the counts expose no record contents.
export async function GET() {
	try {
		await guard("content", "read");
		await connectToDatabase();
		const [ebooks, testimonials, faq, plans, leads, newLeads, newCheckins] = await Promise.all([
			Ebook.countDocuments(),
			Testimonial.countDocuments(),
			Faq.countDocuments(),
			Plan.countDocuments(),
			Lead.countDocuments(),
			Lead.countDocuments({ status: "New" }),
			Checkin.countDocuments({ status: "New" }),
		]);
		return Response.json({ counts: { ebooks, testimonials, faq, plans, leads, newLeads, newCheckins } });
	} catch (e) {
		return errorResponse(e);
	}
}
