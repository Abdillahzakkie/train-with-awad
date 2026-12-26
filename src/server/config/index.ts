import { z } from "zod";

// Placeholder keys let local development run without real third-party accounts.
// Each prefix marks a value that signals "skip the real call" rather than fail.
const PLACEHOLDER_PREFIXES = {
	resend: "re_placeholder",
} as const;

const envSchema = z.object({
	NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
	MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),
	RESEND_API_KEY: z.string().min(1, "RESEND_API_KEY is required"),
	EMAIL_FROM: z.string().min(1, "EMAIL_FROM is required"),
	COACH_NOTIFY_EMAIL: z.string().email("COACH_NOTIFY_EMAIL must be an email address"),
	NEXT_PUBLIC_SITE_URL: z.string().url("NEXT_PUBLIC_SITE_URL must be an absolute URL"),
});

// Read and validate the environment once, at module load, and fail closed.
const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
	const issues = parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; ");
	throw new Error(`Invalid server configuration: ${issues}`);
}

const env = parsed.data;

const emailEnabled = !env.RESEND_API_KEY.startsWith(PLACEHOLDER_PREFIXES.resend);

// A placeholder key is allowed in every environment, so the site deploys and runs
// without real email config: sends are skipped until a real key is set.
export const config = {
	...env,
	emailEnabled,
} as const;

export type TConfig = typeof config;
