/** What is wrong with a new password, or nothing. Shared by the forms and the API. */
export function passwordProblem(password: string): string | undefined {
	if (password.length < 10) return "Use at least 10 characters for the password.";
	// bcrypt ignores everything after 72 bytes.
	if (new TextEncoder().encode(password).length > 72) return "Use a shorter password, up to 72 characters.";
}
