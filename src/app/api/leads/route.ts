import { NextResponse } from "next/server";
import { ServiceError } from "@/server/errors";
import { rateLimit } from "@/server/rateLimit";
import { getRegion } from "@/server/region";
import { createLead } from "@/server/services/leads";
import { applicationSchema } from "@/server/validators/lead";

// POST a coaching application. Validate against the shared schema, record it, and
// notify the coach. A failed notification does not fail the request — the
// application is already saved (ARCHITECTURE.md §9).
export async function POST(request: Request) {
	try {
		await rateLimit(request, "leads", 10, 60);
	} catch (refused) {
		if (refused instanceof Response) return refused;
		// Losing a count must not lose what someone wrote.
		console.error("rate limit failed", refused instanceof Error ? refused.name : "unknown error");
	}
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
		const { name: region } = await getRegion(request.headers);
		await createLead(parsed.data, region);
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
