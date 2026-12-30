import { expect, it } from "vitest";
import { isUploadType, mediaKind, videoPoster } from "@/constants/media";

it.each([
	["/photos/client-1.jpg", "image"],
	["https://ik.imagekit.io/awad/uploads/1-intro.MP4?updatedAt=12", "video"],
	["uploads/1-intro.webm", "video"],
	["trainwithawad/1-favicon.ico", "image"],
	["https://example.com/clip.mp4#t=5", "video"],
	["https://example.com/page?file=clip.mp4", "file"],
	["", "file"],
])("reads %s as %s", (value, kind) => {
	expect(mediaKind(value)).toBe(kind);
});

it("accepts images and the videos every browser plays", () => {
	expect(["image/png", "video/mp4", "video/webm"].every(isUploadType)).toBe(true);
	expect(["video/quicktime", "application/pdf", ""].some(isUploadType)).toBe(false);
});

it("gives a stored video a still picture, and a video from elsewhere none", () => {
	expect(videoPoster("https://ik.imagekit.io/awad/uploads/1-intro.mp4?updatedAt=12#t=3")).toBe(
		"https://ik.imagekit.io/awad/uploads/1-intro.mp4/ik-thumbnail.jpg?tr=so-0.1,w-1280,f-jpg",
	);
	expect(videoPoster("https://example.com/clip.mp4")).toBeUndefined();
});
