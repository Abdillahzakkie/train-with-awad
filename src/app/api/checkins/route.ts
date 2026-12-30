import { NextResponse } from "next/server";
import { createCheckin } from "@/server/services/checkins";
import { checkinSchema } from "@/server/validators/checkin";

// POST a client's weekly check-in: validate, record it, and tell the coach.
export async function POST(request: Request) {
	const parsed = checkinSchema.safeParse(await request.json().catch(() => null));
	if (!parsed.success) {
		return NextResponse.json({ error: "Check the form and try again." }, { status: 400 });
	}
	try {
		await createCheckin(parsed.data);
		return NextResponse.json({ ok: true });
	} catch (error) {
		// The name only: a database error message can quote the health answers.
		console.error("POST /api/checkins failed", error instanceof Error ? error.name : "unknown error");
		return NextResponse.json({ error: "Something went wrong. Try again." }, { status: 500 });
	}
}
