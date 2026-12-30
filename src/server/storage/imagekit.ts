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
 * Looks a key (filePath) up: ImageKit's fileId, which deletes require, and the
 * size of the stored original.
 * ImageKit's file index is eventually consistent — a file is reachable by URL
 * immediately but can take a few seconds to appear in a listing — so a delete
 * right after a create (`retry`) polls until the index catches up, while the
 * common case (an older file, or a true miss) resolves on the first try.
 */
async function find(key: string, retry = false): Promise<{ fileId: string; size?: number } | null> {
	const name = key.slice(key.lastIndexOf("/") + 1);
	const delays = retry ? [0, 1500, 2000, 2500] : [0];
	for (const d of delays) {
		if (d) await new Promise((r) => setTimeout(r, d));
		const items = await ik().assets.list({ searchQuery: `name="${name}"`, type: "file", limit: 100 });
		const match = items.find((f) => "filePath" in f && noSlash((f as { filePath: string }).filePath) === key);
		if (match && "fileId" in match && typeof match.fileId === "string") {
			return { fileId: match.fileId, size: (match as { size?: number }).size };
		}
	}
	return null;
}

async function remove(key: string): Promise<void> {
	if (!key) return;
	const file = await find(key, true);
	if (!file) return;
	await ik().files.delete(file.fileId);
	// Clears the link from the CDN too. The file is gone either way.
	await ik()
		.cache.invalidation.create({ url: publicUrl(key) })
		.catch(() => undefined);
}

async function exists(key: string): Promise<boolean> {
	return (await find(key)) !== null;
}

// ImageKit's own move and rename need file versions, which its free plan lacks
// (VERSION_LIMIT_EXCEEDED), so this uploads the file again from its link.
async function copy(srcKey: string, destKey: string): Promise<void> {
	const source = await find(srcKey);
	if (!source?.size) throw new Error("ImageKit does not list the file to copy.");
	// An earlier try may have got this far.
	if ((await find(destKey))?.size === source.size) return;

	const slash = destKey.lastIndexOf("/");
	const made = await ik().files.upload(
		{
			// Without orig-true ImageKit serves a compressed version, not the original.
			file: `${publicUrl(srcKey)}?tr=orig-true`,
			fileName: destKey.slice(slash + 1),
			folder: `/${destKey.slice(0, slash)}`,
			useUniqueFileName: false,
			overwriteFile: true,
		},
		{ timeout: 240_000 },
	);
	if (made.size !== source.size || noSlash(made.filePath ?? "") !== destKey) {
		if (made.fileId) await ik().files.delete(made.fileId);
		throw new Error("ImageKit did not copy the file whole.");
	}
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
	copy,
	getStream,
};
