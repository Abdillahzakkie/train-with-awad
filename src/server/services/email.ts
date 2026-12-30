import { Resend } from "resend";
import { SITE_URL } from "@/constants/site";
import { config } from "@/server/config";
import type { IEmailMessage } from "@/types";
import { getSettings } from "./settings";

let client: Resend | null = null;

function resend(): Resend {
	if (!client) {
		client = new Resend(config.RESEND_API_KEY);
	}
	return client;
}

// Send one transactional email. When email is disabled (placeholder key), log
// the message the server would send and return ok, so local development works
// without a Resend account.
export async function sendEmail(message: IEmailMessage): Promise<{ ok: true }> {
	if (!config.emailEnabled) {
		console.info("[email] skipped (emailEnabled=false)", { to: message.to, subject: message.subject });
		return { ok: true };
	}
	// The from address is an admin-editable setting (env is the fallback).
	const { emailFrom } = await getSettings();
	const { error } = await resend().emails.send({
		from: emailFrom,
		to: message.to,
		subject: message.subject,
		text: message.text,
	});
	if (error) {
		throw new Error(`send email failed: ${error.message}`, { cause: error });
	}
	return { ok: true };
}

export interface INotifyCoachInput {
	name: string;
	email: string;
	whatsapp?: string;
	goal: string;
	package: string;
}

// Tell the coach a new application arrived. The other answers, the health check
// above all, stay in the admin.
export async function notifyCoach(application: INotifyCoachInput): Promise<{ ok: true }> {
	// Where applications land is an admin-editable setting (env is the fallback).
	const { coachNotifyEmail } = await getSettings();
	return sendEmail({
		to: coachNotifyEmail,
		subject: "New coaching application",
		text: [
			`Name: ${application.name}`,
			`Email: ${application.email}`,
			`WhatsApp: ${application.whatsapp || "Not given"}`,
			`Goal: ${application.goal}`,
			`Package: ${application.package}`,
			"",
			`Read the full application: ${SITE_URL}/admin/leads`,
		].join("\n"),
	});
}

// Tell the coach a client checked in. Their answers are health details, so they
// stay in the admin.
export async function notifyCheckin(name: string): Promise<{ ok: true }> {
	const { coachNotifyEmail } = await getSettings();
	return sendEmail({
		to: coachNotifyEmail,
		subject: "New client check-in",
		text: `${name} sent a check-in.\n\nRead it: ${SITE_URL}/admin/checkins`,
	});
}
