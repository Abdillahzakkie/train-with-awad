import { isUploadType } from "@/constants/media";
import { uploadKey } from "@/server/services/media";
import { ensureStorageReady, signUpload } from "@/server/storage";
import { errorResponse, guard } from "../../_guard";

// Issues a short-lived ticket for the browser to send one file straight to
// storage. A video is larger than a serverless request body may be, so it cannot
// pass through POST /api/admin/upload.
export async function POST(req: Request) {
	try {
		await guard("media", "full");
		const body = await req.json().catch(() => null);
		if (typeof body?.name !== "string" || typeof body?.type !== "string" || !isUploadType(body.type)) {
			return Response.json({ error: "Choose an image, or an MP4 or WebM video." }, { status: 400 });
		}
		await ensureStorageReady();
		return Response.json(await signUpload(uploadKey(body.name), body.type));
	} catch (e) {
		return errorResponse(e);
	}
}
