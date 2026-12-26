import { api } from "@/constants";

// Submit a coaching application. Returns the POST promise; the caller maps success
// and failure to the UI state.
export function useSubmitLead() {
	return (answers: Record<string, unknown>) => api().post("/api/leads", answers);
}
