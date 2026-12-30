import { isUploadType, MEDIA_FOLDER, OLD_MEDIA_FOLDER } from "@/constants/media";
import { listMedia, moveMedia, renameMedia, uploadKey } from "@/server/services/media";
import { deleteObject, ensureStorageReady, uploadObject } from "@/server/storage";
import { errorResponse, guard } from "../_guard";

// A rename or move copies the file, and a video can take a while.
export const maxDuration = 300;

// The storage account can hold other files; only the site's own may be changed.
function isMediaKey(key: string): boolean {
	const [folder = "", file, ...rest] = key.split("/");
	return [MEDIA_FOLDER, OLD_MEDIA_FOLDER].includes(folder) && Boolean(file) && rest.length === 0;
}

// Receives a small file (multipart) and stores it server-side. A larger one goes
// straight to storage with a ticket from ./sign.
export async function POST(req: Request) {
	try {
		await guard("media", "full");
		const form = await req.formData();
		const file = form.get("file");
		if (!(file instanceof File) || !isUploadType(file.type)) {
			return Response.json({ error: "Choose an image, or an MP4 or WebM video." }, { status: 400 });
		}
		await ensureStorageReady();
		const bytes = new Uint8Array(await file.arrayBuffer());
		const { key, publicUrl } = await uploadObject(uploadKey(file.name), bytes, file.type);
		return Response.json({ url: publicUrl, key });
	} catch (e) {
		return errorResponse(e);
	}
}

export async function GET() {
	try {
		await guard("media", "read");
		return Response.json({ items: await listMedia() });
	} catch (e) {
		return errorResponse(e);
	}
}

// Renames a stored file, or with no name moves it out of the old folder, and
// points everything that uses it at the new link.
export async function PATCH(req: Request) {
	try {
		await guard("media", "full");
		const body = await req.json().catch(() => null);
		const key = typeof body?.key === "string" ? body.key : "";
		const name = typeof body?.name === "string" ? body.name.trim() : "";
		if (!isMediaKey(key)) return Response.json({ error: "Unknown file." }, { status: 400 });
		if (body.name === undefined && key.startsWith(`${OLD_MEDIA_FOLDER}/`))
			return Response.json(await moveMedia(key));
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
		if (typeof key !== "string" || !isMediaKey(key)) {
			return Response.json({ error: "Unknown file." }, { status: 400 });
		}
		await deleteObject(key);
		return Response.json({ ok: true });
	} catch (e) {
		return errorResponse(e);
	}
}
