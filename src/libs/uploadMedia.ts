"use client";

import { isAxiosError } from "axios";
import { api } from "@/constants";
import { isUploadType } from "@/constants/media";
import type { IUploadTicket } from "@/types";

// The host rejects a request body over 4.5 MB, so anything near it goes straight
// to storage with a signed ticket.
const DIRECT_OVER = 4 * 1024 * 1024;
const MAX_BYTES = 100 * 1024 * 1024;

/** Upload one image or video and return its public URL. Throws a message to show. */
export async function uploadMedia(file: File, onProgress?: (percent: number) => void): Promise<string> {
	if (!isUploadType(file.type)) throw new Error("Choose an image, or a video saved as MP4 or WebM.");
	if (file.size > MAX_BYTES) throw new Error("That file is over 100 MB. Make a smaller version and try again.");

	const onUploadProgress = ({ loaded, total }: { loaded: number; total?: number }) => {
		if (total) onProgress?.(Math.round((loaded / total) * 100));
	};
	try {
		if (file.size <= DIRECT_OVER) {
			const form = new FormData();
			form.append("file", file);
			const { data } = await api().post<{ url: string }>("/api/admin/upload", form, { onUploadProgress });
			return data.url;
		}
		const { data: ticket } = await api().post<IUploadTicket>("/api/admin/upload/sign", {
			name: file.name,
			type: file.type,
		});
		let body: File | FormData = file;
		if (ticket.fields) {
			body = new FormData();
			for (const [key, value] of Object.entries(ticket.fields)) body.append(key, value);
			body.append("file", file);
		}
		await api().request({
			method: ticket.fields ? "POST" : "PUT",
			url: ticket.url,
			data: body,
			headers: ticket.fields ? undefined : { "Content-Type": file.type },
			// Storage is another origin; the admin session cookie stays here.
			withCredentials: false,
			onUploadProgress,
		});
		return ticket.publicUrl;
	} catch (error) {
		console.error("upload failed", isAxiosError(error) ? (error.response?.status ?? error.code) : error);
		throw new Error("That upload didn't work. Check your connection and try again.");
	}
}
