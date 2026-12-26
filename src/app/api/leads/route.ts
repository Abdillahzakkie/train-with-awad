import { NextResponse } from "next/server";
import { ServiceError } from "@/server/errors";
import { createLead } from "@/server/services/leads";
import { applicationSchema } from "@/server/validators/lead";

// POST a coaching application. Validate against the shared schema, record it, and
// notify the coach. A failed notification does not fail the request — the
// application is already saved (ARCHITECTURE.md §9).
export async function POST(request: Request) {
	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return NextResponse.json({ error: "Send a valid request body." }, { status: 400 });
	}

	const parsed = applicationSchema.safeParse(body);
	if (!parsed.success) {
		return NextResponse.json(
			{ error: "Check the form and try again.", issues: parsed.error.flatten().fieldErrors },
			{ status: 400 },
		);
	}

	try {
		await createLead(parsed.data);
		return NextResponse.json({ ok: true });
	} catch (error) {
		if (error instanceof ServiceError) {
			return NextResponse.json({ error: error.message }, { status: error.status });
		}
		// The name only: a database error message can quote the health answers.
		console.error("POST /api/leads failed", error instanceof Error ? error.name : "unknown error");
		return NextResponse.json({ error: "Something went wrong. Try again." }, { status: 500 });
	}
}
