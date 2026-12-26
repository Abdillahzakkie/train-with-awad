/** The storage key for an uploaded file: its own name, made safe and unique. */
export function uploadKey(fileName: string): string {
	return `uploads/${Date.now()}-${fileName.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
}
