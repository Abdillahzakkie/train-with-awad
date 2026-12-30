import { beforeEach, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.stubEnv("IMAGEKIT_URL_ENDPOINT", "https://ik.imagekit.io/test");

type TFile = { filePath: string; fileId: string; size: number };
const store = vi.hoisted(() => ({ files: [] as TFile[], uploads: [] as string[], copiedSize: 90 }));
const NotFoundError = vi.hoisted(() => class extends Error {});
vi.mock("@imagekit/nodejs", () => ({
	toFile: vi.fn(),
	default: class {
		static NotFoundError = NotFoundError;
		files = {
			upload: async ({ file, folder, fileName }: { file: string; folder: string; fileName: string }) => {
				store.uploads.push(file);
				const made = { filePath: `${folder}/${fileName}`, fileId: "new", size: store.copiedSize };
				store.files.push(made);
				return made;
			},
			delete: async (id: string) => {
				store.files = store.files.filter((item) => item.fileId !== id);
			},
		};
		assets = {
			list: async ({ path }: { path?: string }) => {
				if (path) throw new NotFoundError();
				return store.files;
			},
		};
	},
}));
const { imagekitProvider } = await import("@/server/storage/imagekit");
const paths = () => store.files.map((item) => item.filePath);

beforeEach(() => {
	store.files = [{ filePath: "/uploads/1-a.mp4", fileId: "old", size: 90 }];
	store.uploads = [];
	store.copiedSize = 90;
});

it("copies the original, not the compressed version ImageKit serves", async () => {
	await imagekitProvider.copy("uploads/1-a.mp4", "trainwithawad/1-a.mp4");
	expect(store.uploads).toEqual(["https://ik.imagekit.io/test/uploads/1-a.mp4?tr=orig-true"]);
	expect(paths()).toEqual(["/uploads/1-a.mp4", "/trainwithawad/1-a.mp4"]);
});

it("refuses a copy of the wrong size, and removes it", async () => {
	store.copiedSize = 24;
	await expect(imagekitProvider.copy("uploads/1-a.mp4", "trainwithawad/1-a.mp4")).rejects.toThrow("whole");
	expect(paths()).toEqual(["/uploads/1-a.mp4"]);
});

it("does not upload again when an earlier try already copied it", async () => {
	await imagekitProvider.copy("uploads/1-a.mp4", "trainwithawad/1-a.mp4");
	await imagekitProvider.copy("uploads/1-a.mp4", "trainwithawad/1-a.mp4");
	expect(store.uploads).toHaveLength(1);
});

it("lists nothing for a folder that does not exist yet", async () => {
	expect(await imagekitProvider.list("trainwithawad")).toEqual([]);
});
