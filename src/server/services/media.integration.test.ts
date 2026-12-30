import mongoose from "mongoose";
import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest";

const DB_NAME = `train-with-awad-itest-media-${process.pid}-${Date.now()}`;
process.env.MONGODB_URI = `mongodb://127.0.0.1:27018/${DB_NAME}`;

vi.mock("server-only", () => ({}));

const files = new Set<string>();
vi.mock("@/server/storage", () => ({
	publicUrl: (key: string) => `https://cdn.test/${key}`,
	listObjects: async (folder: string) =>
		[...files]
			.filter((key) => key.startsWith(`${folder}/`))
			.map((key) => ({ key, lastModified: key.split("/")[1] })),
	copyObject: async (from: string, to: string) => {
		if (!files.has(from)) throw new Error("missing");
		files.add(to);
	},
	deleteObject: async (key: string) => void files.delete(key),
}));

const { listMedia, moveMedia, renameMedia, uploadKey } = await import("@/server/services/media");
const { SiteContent } = await import("@/server/models/SiteContent");
const { Settings } = await import("@/server/models/Settings");
const { Ebook } = await import("@/server/models/Ebook");
const { connectToDatabase } = await import("@/server/db/connect");

const OLD = "https://cdn.test/uploads/1-gym.jpg";
const OTHER = "https://cdn.test/uploads/2-meal.jpg";
const coverOf = async (slug: string) => (await Ebook.findOne({ slug }).lean())?.cover;
const heroOf = async () => (await SiteContent.findOne({ key: "site" }).lean())?.data.pages.home.image;

beforeAll(async () => {
	await connectToDatabase();
	expect(mongoose.connection.name).toContain("itest");
});
afterAll(async () => {
	await mongoose.connection.dropDatabase();
	await mongoose.disconnect();
});

beforeEach(async () => {
	vi.restoreAllMocks();
	files.clear();
	files.add("uploads/1-gym.jpg");
	await mongoose.connection.dropDatabase();
	await SiteContent.create({
		key: "site",
		data: { pages: { home: { image: `${OLD}?v=1`, photos: [{ image: OTHER }] } } },
	});
	await Settings.create({ key: "settings", data: { logoUrl: OLD, faviconUrl: OLD } });
	await Ebook.create({ slug: "saved", title: "A", priceGBP: 1, cover: OLD });
	await Ebook.create({ slug: "other", title: "C", priceGBP: 1, cover: OTHER });
});

it("moves the file, keeps its ending, and updates every use of it", async () => {
	const { key, url } = await renameMedia("uploads/1-gym.jpg", "Awad at the gym");

	expect(key).toMatch(/^uploads\/\d+-Awad_at_the_gym\.jpg$/);
	expect([...files]).toEqual([key]);
	expect(await heroOf()).toBe(`${url}?v=1`);
	expect((await Settings.findOne({ key: "settings" }).lean())?.data).toEqual({ logoUrl: url, faviconUrl: url });
	expect(await coverOf("saved")).toBe(url);
	expect(await coverOf("other")).toBe(OTHER);
});

it("does not double an ending the person typed", async () => {
	expect((await renameMedia("uploads/1-gym.jpg", "new.JPG")).key).toMatch(/-new\.jpg$/);
});

it("keeps the old file and links when a link can't be saved", async () => {
	vi.spyOn(Ebook, "updateOne").mockImplementationOnce(() => {
		throw new Error("database down");
	});
	await expect(renameMedia("uploads/1-gym.jpg", "new")).rejects.toThrow("database down");
	expect([...files]).toEqual(["uploads/1-gym.jpg"]);
	expect(await heroOf()).toBe(`${OLD}?v=1`);
	expect(await coverOf("saved")).toBe(OLD);
});

it("moves an old file to the current folder under the same name, links included", async () => {
	files.add("trainwithawad/3-new.jpg");
	const { url } = await moveMedia("uploads/1-gym.jpg");

	expect(url).toBe("https://cdn.test/trainwithawad/1-gym.jpg");
	expect((await listMedia()).map((item) => item.key)).toEqual(["trainwithawad/3-new.jpg", "trainwithawad/1-gym.jpg"]);
	expect(await heroOf()).toBe(`${url}?v=1`);
	expect(await coverOf("saved")).toBe(url);
	expect(await coverOf("other")).toBe(OTHER);
});

it("puts new uploads in the site's folder", () => {
	expect(uploadKey("my photo.jpg")).toMatch(/^trainwithawad\/\d+-my_photo\.jpg$/);
});
