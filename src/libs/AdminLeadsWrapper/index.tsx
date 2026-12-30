"use client";

import { APPLICATION_STEPS } from "@/content/application";
import { DEFAULT_REGION } from "@/content/zones";
import AdminInbox, { answerGroups, formatWhen, type IAnswerGroup, type IInboxItem } from "@/libs/AdminInbox";

interface ILead extends IInboxItem {
	// Set on enquiries from the older contact form; an application has a package
	// and answers.
	mode?: "online" | "in-person";
	goal?: string;
	package?: string;
	region?: string;
	answers?: Record<string, unknown>;
	source?: string;
}

const MODE_LABEL: Record<NonNullable<ILead["mode"]>, string> = {
	online: "Online coaching",
	"in-person": "In-person coaching",
};

const wants = (lead: ILead) => lead.package ?? (lead.mode ? MODE_LABEL[lead.mode] : "Not given");

function groups(lead: ILead): IAnswerGroup[] {
	const rows: [string, string][] = [["Wants", wants(lead)]];
	if (lead.region) rows.push(["Prices they saw", lead.region === DEFAULT_REGION ? "Your main prices" : lead.region]);
	rows.push(["Sent", formatWhen(lead.createdAt)]);
	if (lead.source) rows.push(["From page", lead.source]);

	const answers: IAnswerGroup[] = lead.answers
		? answerGroups(APPLICATION_STEPS, lead.answers)
		: [
				{
					title: "Their message",
					rows: [
						["Email", lead.email],
						["Phone", lead.phone || "Not given"],
						["Goal", lead.goal || "Not given"],
					],
				},
			];
	return [{ title: "Summary", rows }, ...answers];
}

export default function AdminLeadsWrapper({ openId }: { openId?: string }) {
	return (
		<AdminInbox<ILead>
			resource="leads"
			title="Enquiries"
			subtitle="People who applied for coaching, newest first."
			noun="enquiry"
			emptyTitle="No enquiries yet"
			emptyText="When someone sends the application form, their answers appear here."
			meta={wants}
			groups={groups}
			openId={openId}
		/>
	);
}
