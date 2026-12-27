import { renameMedia, uploadKey } from "@/server/services/media";
import { deleteObject, ensureStorageReady, listObjects, uploadObject } from "@/server/storage";
import { errorResponse, guard } from "../_guard";

// Receives a small file (multipart) and stores it server-side. A larger one goes
// straight to storage with a ticket from ./sign.
export async function POST(req: Request) {
	try {
		await guard("media", "full");
		const form = await req.formData();
		const file = form.get("file");
		if (!(file instanceof File)) return Response.json({ error: "A file is required." }, { status: 400 });
		await ensureStorageReady();
		const bytes = new Uint8Array(await file.arrayBuffer());
		const { key, publicUrl } = await uploadObject(
			uploadKey(file.name),
			bytes,
			file.type || "application/octet-stream",
		);
		return Response.json({ url: publicUrl, key });
	} catch (e) {
		return errorResponse(e);
	}
}

export async function GET() {
	try {
		await guard("media", "read");
		return Response.json({ items: await listObjects() });
	} catch (e) {
		return errorResponse(e);
	}
}

// Renames a stored file and points everything that uses it at the new link.
export async function PATCH(req: Request) {
	try {
		await guard("media", "full");
		const body = await req.json().catch(() => null);
		const key = typeof body?.key === "string" ? body.key : "";
		const name = typeof body?.name === "string" ? body.name.trim() : "";
		if (!/^uploads\/[^/]+$/.test(key)) return Response.json({ error: "Unknown file." }, { status: 400 });
		if (!/[a-z0-9]/i.test(name) || name.length > 100) {
			return Response.json({ error: "Use English letters or numbers, up to 100 characters." }, { status: 400 });
		}
		return Response.json(await renameMedia(key, name));
	} catch (e) {
		return errorResponse(e);
	}
}

export async function DELETE(req: Request) {
	try {
		await guard("media", "full");
		const key = (await req.json().catch(() => null))?.key;
		if (typeof key !== "string" || !key) return Response.json({ error: "key is required." }, { status: 400 });
		await deleteObject(key);
		return Response.json({ ok: true });
	} catch (e) {
		return errorResponse(e);
	}
}
