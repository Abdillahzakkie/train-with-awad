import { connectToDatabase } from "@/server/db/connect";
import { Lead, type TLeadDoc } from "@/server/models/Lead";
import { notifyCoach } from "@/server/services/email";
import type { TApplication } from "@/types";

// Record one application, then notify the coach. The input is already validated
// upstream by the route against the shared zod schema; `region` is the pricing
// zone the server saw the applicant in.
//
// A failed email does not fail the request: the application is saved, so the
// email error is logged and swallowed here on purpose, not rethrown.
export async function createLead(answers: TApplication, region?: string): Promise<TLeadDoc> {
	await connectToDatabase();
	const { name, email, whatsapp, goal, package: chosen } = answers;
	const lead = await Lead.create({ name, email, phone: whatsapp, goal, package: chosen, region, answers });

	try {
		await notifyCoach({ name, email, whatsapp, goal, package: chosen });
	} catch (error) {
		console.error("notify coach failed; application is saved", { leadId: String(lead._id), error });
	}

	return lead;
}
