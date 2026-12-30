import "server-only";
import { NextResponse } from "next/server";
import { requirePermission, type TAccess, type TResource } from "@/server/iam";

// The single entry point the admin CRUD routes call at the top of every handler:
// returns {session, perms} or throws a 401/403 Response for errorResponse to return.
export function guard(resource: TResource, need: TAccess) {
	return requirePermission(resource, need);
}

// Turns a caught error into a response: a thrown Response (401/403) is returned
// as-is, and so is a mistake in the request that the database caught. Anything
// else is logged and becomes an opaque 500 (no internal detail).
export function errorResponse(e: unknown): Response {
	if (e instanceof Response) return e;
	const { name, code } = (e ?? {}) as { name?: string; code?: number };
	// An id that no record could have.
	if (name === "CastError") return NextResponse.json({ error: "Not found." }, { status: 404 });
	if (name === "ValidationError") {
		return NextResponse.json({ error: "Some fields are missing or not right." }, { status: 400 });
	}
	if (code === 11000) {
		return NextResponse.json({ error: "Another one already uses that name or address." }, { status: 409 });
	}
	console.error("admin route error:", e);
	return NextResponse.json({ error: "Internal server error." }, { status: 500 });
}
