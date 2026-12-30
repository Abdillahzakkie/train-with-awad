import { z } from "zod";
import { getStoredContent } from "@/server/data";
import { connectToDatabase } from "@/server/db/connect";
import { SiteContent } from "@/server/models/SiteContent";
import { errorResponse, guard } from "../_guard";

export async function GET() {
	try {
		await guard("content", "read");
		return Response.json(await getStoredContent());
	} catch (e) {
		return errorResponse(e);
	}
}

const pageSchema = z.looseObject({
	slug: z.string(),
	metaTitle: z.string(),
	metaDescription: z.string(),
	sections: z.array(
		z.looseObject({
			id: z.string(),
			type: z.string(),
			order: z.number(),
			visible: z.boolean(),
			fields: z.record(z.string(), z.unknown()),
		}),
	),
});
const bodySchema = z.object({
	data: z.object({ pages: z.record(z.string(), pageSchema) }),
	// The version these edits started from.
	version: z.iso.datetime().nullable(),
});

// Every page is saved at once, so a save made from an older copy would undo what
// someone else, another tab, or a media move changed since. It is refused.
export async function PUT(req: Request) {
	try {
		await guard("content", "full");
		const parsed = bodySchema.safeParse(await req.json().catch(() => null));
		if (!parsed.success) return Response.json({ error: "Those pages can't be saved." }, { status: 400 });
		const { data, version } = parsed.data;

		await connectToDatabase();
		const saved = version
			? await SiteContent.findOneAndUpdate(
					{ key: "site", updatedAt: new Date(version) },
					{ $set: { data } },
					{ returnDocument: "after" },
				).lean<{ updatedAt: Date }>()
			: // A second first save fails on the unique key.
				await SiteContent.create({ key: "site", data }).catch((e) =>
					e.code === 11000 ? null : Promise.reject(e),
				);
		if (!saved) {
			return Response.json(
				{ error: "These pages changed since you opened them. Copy your new text, then refresh the page." },
				{ status: 409 },
			);
		}
		return Response.json({ ok: true, version: (saved as { updatedAt: Date }).updatedAt.toISOString() });
	} catch (e) {
		return errorResponse(e);
	}
}
