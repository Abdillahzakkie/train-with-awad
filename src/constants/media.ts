// What a stored file or link is, by its extension. Shared by the storage
// providers, the public site, and the admin, so all three agree.
export type TMediaKind = "image" | "video" | "file";

const IMAGE_EXT = /\.(png|jpe?g|webp|gif|avif|svg)$/i;
const VIDEO_EXT = /\.(mp4|mov|webm|m4v|ogv)$/i;

export function mediaKind(keyOrUrl: string): TMediaKind {
	const path = keyOrUrl.split(/[?#]/)[0] ?? "";
	if (IMAGE_EXT.test(path)) return "image";
	if (VIDEO_EXT.test(path)) return "video";
	return "file";
}

// The formats every current browser plays. A .mov from an iPhone does not play
// in Chrome or on Android, so it is turned away at upload.
export const VIDEO_TYPES = ["video/mp4", "video/webm"];
export const UPLOAD_ACCEPT = ["image/*", ...VIDEO_TYPES].join(",");

export function isUploadType(type: string): boolean {
	return type.startsWith("image/") || VIDEO_TYPES.includes(type);
}
