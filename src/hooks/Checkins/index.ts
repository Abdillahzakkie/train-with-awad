import { api } from "@/constants";

// Submit a client's weekly check-in. Returns the POST promise; the caller maps
// success and failure to the UI state.
export function useSubmitCheckin() {
	return (answers: Record<string, unknown>) => api().post("/api/checkins", answers);
}
