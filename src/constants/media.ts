// What a stored file or link is, by its extension. Shared by the storage
// providers, the public site, and the admin, so all three agree.
export type TMediaKind = "image" | "video" | "file";

// Where uploads go. Files from before the folder had the site's name stay in the
// old one until an admin moves them.
export const MEDIA_FOLDER = "trainwithawad";
export const OLD_MEDIA_FOLDER = "uploads";

/** A stored file's own name: its key is `<folder>/<timestamp>-<name>`. */
export const mediaName = (key: string) => key.replace(/^[^/]+\/(\d+-)?/, "");

const IMAGE_EXT = /\.(png|jpe?g|webp|gif|avif|svg|ico)$/i;
const VIDEO_EXT = /\.(mp4|mov|webm|m4v|ogv)$/i;

export function mediaKind(keyOrUrl: string): TMediaKind {
	const path = keyOrUrl.split(/[?#]/)[0] ?? "";
	if (IMAGE_EXT.test(path)) return "image";
	if (VIDEO_EXT.test(path)) return "video";
	return "file";
}

/**
 * A still picture of a video, to show until it plays. ImageKit makes one from
 * any video it stores; other hosts have none.
 */
export function videoPoster(url: string): string | undefined {
	const path = url.split(/[?#]/)[0] ?? "";
	if (!path.startsWith("https://ik.imagekit.io/")) return undefined;
	return `${path}/ik-thumbnail.jpg?tr=so-0.1,w-1280,f-jpg`;
}

// The formats every current browser plays. A .mov from an iPhone does not play
// in Chrome or on Android, so it is turned away at upload.
export const VIDEO_TYPES = ["video/mp4", "video/webm"];
export const UPLOAD_ACCEPT = ["image/*", ...VIDEO_TYPES].join(",");

export function isUploadType(type: string): boolean {
	return type.startsWith("image/") || VIDEO_TYPES.includes(type);
}
