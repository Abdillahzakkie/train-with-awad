"use client";

import { CHECKIN_STEPS } from "@/content/checkin";
import AdminInbox, { answerGroups, formatWhen, type IInboxItem } from "@/libs/AdminInbox";

interface ICheckin extends IInboxItem {
	answers: Record<string, unknown>;
}

export default function AdminCheckinsWrapper({ openId }: { openId?: string }) {
	return (
		<AdminInbox<ICheckin>
			resource="checkins"
			title="Check-ins"
			subtitle="Your clients' Sunday check-ins, newest first. They send them at trainwithawad.com/checkin."
			noun="check-in"
			emptyTitle="No check-ins yet"
			emptyText="When a client sends their Sunday check-in, their answers appear here."
			meta={(item) => `${item.answers.weight} kg`}
			groups={(item) => [
				{ title: "Summary", rows: [["Sent", formatWhen(item.createdAt)]] },
				...answerGroups(CHECKIN_STEPS, item.answers),
			]}
			openId={openId}
		/>
	);
}
