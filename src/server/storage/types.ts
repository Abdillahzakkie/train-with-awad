import "server-only";

import type { IStorageObject, IUploadTicket } from "@/types";

// The storage contract the app depends on. Every media operation goes through
// these methods, so the rest of the codebase never knows which backend stores
// the bytes. `key` is always in `<folder>/<name>` form (no leading slash).
export interface IStorageProvider {
	publicUrl(key: string): string;
	// Prepares the backing store (e.g. create the bucket). No-op where unneeded.
	ensureReady(): Promise<void>;
	upload(key: string, body: Uint8Array, contentType: string): Promise<{ key: string; publicUrl: string }>;
	// A short-lived permit for the browser to send one file straight to storage.
	signUpload(key: string, contentType: string): Promise<IUploadTicket>;
	// The files in a folder, newest first; none when the folder does not exist.
	list(folder: string): Promise<IStorageObject[]>;
	remove(key: string): Promise<void>;
	exists(key: string): Promise<boolean>;
	// Copies the original file, full quality, to a new key. Resolves only once the
	// copy is complete, so the caller may then remove the source.
	copy(srcKey: string, destKey: string): Promise<void>;
	getStream(key: string): Promise<{ body: ReadableStream; contentType: string } | null>;
}
