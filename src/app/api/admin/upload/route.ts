import { deleteObject, ensureStorageReady, listObjects, uploadObject } from "@/server/storage";
import { errorResponse, guard } from "../_guard";
import { uploadKey } from "./_key";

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
