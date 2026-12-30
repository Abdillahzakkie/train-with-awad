import "server-only";
import { MEDIA_FOLDER, OLD_MEDIA_FOLDER } from "@/constants/media";
import { connectToDatabase } from "@/server/db/connect";
import { Ebook } from "@/server/models/Ebook";
import { Settings } from "@/server/models/Settings";
import { SiteContent } from "@/server/models/SiteContent";
import { copyObject, deleteObject, listObjects, publicUrl } from "@/server/storage";
import type { IStorageObject } from "@/types";

/** The storage key for a file: its own name, made safe and unique. */
export function uploadKey(fileName: string, folder = MEDIA_FOLDER): string {
	return `${folder}/${Date.now()}-${fileName.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
}

// Point every saved use of a media link at another one: page copy, the logo, and
// ebook covers.
async function moveLinks(from: string, to: string): Promise<void> {
	await connectToDatabase();
	const [content, settings, ebooks] = await Promise.all([
		SiteContent.findOne({ key: "site" }).lean(),
		Settings.findOne({ key: "settings" }).lean(),
		Ebook.find().select("cover").lean(),
	]);
	const swap = (data: unknown) => JSON.parse(JSON.stringify(data).replaceAll(from, to));

	if (content && JSON.stringify(content.data).includes(from)) {
		await SiteContent.updateOne({ key: "site" }, { $set: { data: swap(content.data) } });
	}
	if (settings && JSON.stringify(settings.data).includes(from)) {
		await Settings.updateOne({ key: "settings" }, { $set: { data: swap(settings.data) } });
	}
	for (const ebook of ebooks.filter((item) => item.cover?.includes(from))) {
		await Ebook.updateOne({ _id: ebook._id }, { $set: { cover: ebook.cover.replaceAll(from, to) } });
	}
}

/** Every uploaded file, newest first, the old folder's included. */
export async function listMedia(): Promise<IStorageObject[]> {
	const folders = await Promise.all([MEDIA_FOLDER, OLD_MEDIA_FOLDER].map((folder) => listObjects(folder)));
	return folders.flat().sort((a, b) => b.lastModified.localeCompare(a.lastModified));
}

/**
 * Give a stored file a new key and update everything that uses it. The old file
 * goes last, so a page never points at a missing file, and no copy is left.
 */
async function rekey(key: string, next: string): Promise<{ key: string; url: string }> {
	const [from, to] = [publicUrl(key), publicUrl(next)];

	await copyObject(key, next);
	try {
		await moveLinks(from, to);
	} catch (e) {
		// Some links may have moved before the failure. The copy stays unless every
		// link is back on the old file.
		await moveLinks(to, from)
			.then(() => deleteObject(next))
			.catch((error) => console.error("media links not restored", error));
		throw e;
	}
	await deleteObject(key);
	return { key: next, url: to };
}

/** Rename a file within its folder. */
export async function renameMedia(key: string, name: string): Promise<{ key: string; url: string }> {
	const ending = key.match(/\.[a-z0-9]+$/i)?.[0] ?? "";
	const stem = name.toLowerCase().endsWith(ending.toLowerCase()) ? name.slice(0, name.length - ending.length) : name;
	return rekey(key, uploadKey(`${stem}${ending}`, key.split("/")[0]));
}

/** Move a file from the old folder to the current one, under the same name. */
export async function moveMedia(key: string): Promise<{ key: string; url: string }> {
	return rekey(key, key.replace(OLD_MEDIA_FOLDER, MEDIA_FOLDER));
}
