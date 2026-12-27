import "server-only";
import { connectToDatabase } from "@/server/db/connect";
import { Ebook } from "@/server/models/Ebook";
import { Settings } from "@/server/models/Settings";
import { SiteContent } from "@/server/models/SiteContent";
import { publicUrl, renameObject } from "@/server/storage";

/** The storage key for a file: its own name, made safe and unique. */
export function uploadKey(fileName: string): string {
	return `uploads/${Date.now()}-${fileName.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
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

/**
 * Rename a stored file and update everything that uses it. The file moves, so no
 * copy is left under the old name. If the links can't be saved, the old name
 * comes back, so a page never points at a missing file.
 */
export async function renameMedia(key: string, name: string): Promise<{ key: string; url: string }> {
	const ending = key.match(/\.[a-z0-9]+$/i)?.[0] ?? "";
	const stem = name.toLowerCase().endsWith(ending.toLowerCase()) ? name.slice(0, name.length - ending.length) : name;
	const renamed = uploadKey(`${stem}${ending}`);
	const [from, to] = [publicUrl(key), publicUrl(renamed)];

	await renameObject(key, renamed);
	try {
		await moveLinks(from, to);
	} catch (e) {
		await renameObject(renamed, key);
		// Some links may have moved before the failure.
		await moveLinks(to, from).catch((error) => console.error("media links not restored", error));
		throw e;
	}
	return { key: renamed, url: to };
}
