import "server-only";
import ImageKit, { toFile } from "@imagekit/nodejs";
import { mediaKind } from "@/constants/media";
import type { IStorageObject, IUploadTicket } from "@/types";
import type { IStorageProvider } from "./types";

const URL_ENDPOINT = process.env.IMAGEKIT_URL_ENDPOINT || "";

// Lazily constructed so importing this module (the provider index imports both
// providers) never instantiates the client unless ImageKit is the active one.
// The @imagekit/nodejs v7 client authenticates with the private key; URLs are
// built from the endpoint below, so no urlEndpoint is passed here.
let client: ImageKit | null = null;
function ik(): ImageKit {
	if (!client) {
		client = new ImageKit({ privateKey: process.env.IMAGEKIT_PRIVATE_KEY || "" });
	}
	return client;
}

const noSlash = (p: string) => p.replace(/^\/+/, "");

function publicUrl(key: string): string {
	return `${URL_ENDPOINT}/${noSlash(key)}`;
}

// ImageKit auto-creates folders on upload; nothing to provision.
async function ensureReady(): Promise<void> {}

async function upload(
	key: string,
	body: Uint8Array,
	_contentType: string,
): Promise<{ key: string; publicUrl: string }> {
	const slash = key.lastIndexOf("/");
	const folder = slash >= 0 ? key.slice(0, slash) : "/";
	const fileName = slash >= 0 ? key.slice(slash + 1) : key;
	const res = await ik().files.upload({
		file: await toFile(Buffer.from(body), fileName),
		fileName,
		folder,
		useUniqueFileName: false,
		overwriteFile: true,
	});
	const outKey = noSlash(res.filePath ?? `${folder}/${fileName}`);
	return { key: outKey, publicUrl: publicUrl(outKey) };
}

const UPLOAD_URL = "https://upload.imagekit.io/api/v1/files/upload";

// ImageKit checks the signature, not the private key, so the browser never sees
// the key. A ticket lasts 30 minutes, enough for a large video on a slow line.
async function signUpload(key: string): Promise<IUploadTicket> {
	const publicKey = process.env.IMAGEKIT_PUBLIC_KEY;
	if (!publicKey) throw new Error("IMAGEKIT_PUBLIC_KEY is required for direct uploads.");
	const { token, expire, signature } = ik().helper.getAuthenticationParameters();
	const slash = key.lastIndexOf("/");
	return {
		url: UPLOAD_URL,
		publicUrl: publicUrl(key),
		fields: {
			fileName: key.slice(slash + 1),
			folder: `/${key.slice(0, Math.max(slash, 0))}`,
			useUniqueFileName: "false",
			publicKey,
			token,
			expire: String(expire),
			signature,
		},
	};
}

// assets.list returns files and folders; keep the files and shape them.
async function list(folder: string): Promise<IStorageObject[]> {
	let items: Awaited<ReturnType<ImageKit["assets"]["list"]>>;
	try {
		items = await ik().assets.list({ path: folder, type: "file", limit: 1000 });
	} catch (e) {
		if (e instanceof ImageKit.NotFoundError) return [];
		throw e;
	}
	return items
		.filter((f): f is typeof f & { filePath: string } => "filePath" in f && typeof f.filePath === "string")
		.map((f) => {
			const key = noSlash(f.filePath);
			return {
				key,
				url: publicUrl(key),
				size: (f as { size?: number }).size ?? 0,
				lastModified: (f as { updatedAt?: string }).updatedAt ?? new Date().toISOString(),
				kind: mediaKind(key),
			};
		})
		.sort((a, b) => b.lastModified.localeCompare(a.lastModified));
}

/**
 * Resolves a key (filePath) to ImageKit's fileId, which deletes require.
 * ImageKit's file index is eventually consistent — a file is reachable by URL
 * immediately but can take a few seconds to appear in a listing — so a delete
 * right after a create (`retry`) polls until the index catches up, while the
 * common case (an older file, or a true miss) resolves on the first try.
 */
async function fileIdFor(key: string, retry = false): Promise<string | null> {
	const name = key.slice(key.lastIndexOf("/") + 1);
	const delays = retry ? [0, 1500, 2000, 2500] : [0];
	for (const d of delays) {
		if (d) await new Promise((r) => setTimeout(r, d));
		const items = await ik().assets.list({ searchQuery: `name="${name}"`, type: "file", limit: 100 });
		const match = items.find((f) => "filePath" in f && noSlash((f as { filePath: string }).filePath) === key);
		if (match && "fileId" in match && typeof match.fileId === "string") return match.fileId;
	}
	return null;
}

async function remove(key: string): Promise<void> {
	if (!key) return;
	const id = await fileIdFor(key, true);
	if (id) await ik().files.delete(id);
}

async function exists(key: string): Promise<boolean> {
	return (await fileIdFor(key)) !== null;
}

// ImageKit renames in place, every version included, so no second copy exists at
// any point. The purge clears the old name from its CDN as well.
async function rename(srcKey: string, destKey: string): Promise<void> {
	const folder = destKey.slice(0, destKey.lastIndexOf("/"));
	if (!srcKey.startsWith(`${folder}/`)) {
		// The folder may exist already. If it could not be made, the move fails.
		await ik()
			.folders.create({ folderName: folder, parentFolderPath: "/" })
			.catch(() => undefined);
		await ik().files.move({ sourceFilePath: `/${srcKey}`, destinationPath: `/${folder}/` });
		return;
	}
	await ik().files.rename({
		filePath: `/${srcKey}`,
		newFileName: destKey.slice(destKey.lastIndexOf("/") + 1),
		purgeCache: true,
	});
}

async function getStream(key: string): Promise<{ body: ReadableStream; contentType: string } | null> {
	const res = await fetch(publicUrl(key));
	if (!res.ok || !res.body) return null;
	return {
		body: res.body,
		contentType: res.headers.get("content-type") || "application/octet-stream",
	};
}

export const imagekitProvider: IStorageProvider = {
	publicUrl,
	ensureReady,
	upload,
	signUpload,
	list,
	remove,
	exists,
	rename,
	getStream,
};
