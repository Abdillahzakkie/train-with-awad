import { expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const calls: [string, unknown][] = [];
const NotFoundError = vi.hoisted(() => class extends Error {});
vi.mock("@imagekit/nodejs", () => ({
	toFile: vi.fn(),
	default: class {
		static NotFoundError = NotFoundError;
		folders = { create: async () => Promise.reject(new Error("already exists")) };
		files = {
			move: async (body: unknown) => void calls.push(["move", body]),
			rename: async (body: unknown) => void calls.push(["rename", body]),
		};
		assets = { list: async () => Promise.reject(new NotFoundError()) };
	},
}));
const { imagekitProvider } = await import("@/server/storage/imagekit");

it("moves between folders and renames within one", async () => {
	await imagekitProvider.rename("uploads/1-a.jpg", "trainwithawad/1-a.jpg");
	await imagekitProvider.rename("trainwithawad/1-a.jpg", "trainwithawad/2-b.jpg");
	expect(calls).toEqual([
		["move", { sourceFilePath: "/uploads/1-a.jpg", destinationPath: "/trainwithawad/" }],
		["rename", { filePath: "/trainwithawad/1-a.jpg", newFileName: "2-b.jpg", purgeCache: true }],
	]);
});

it("lists nothing for a folder that does not exist yet", async () => {
	expect(await imagekitProvider.list("trainwithawad")).toEqual([]);
});
