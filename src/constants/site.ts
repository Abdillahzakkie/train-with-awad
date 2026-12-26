const configured = process.env.NEXT_PUBLIC_SITE_URL;
// Vercel sets this to the project's production domain, so links follow the
// custom domain once it is attached.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

// The public origin for canonical links, the sitemap, and emails. A localhost
// value left over in a Vercel environment never wins.
export const SITE_URL =
	vercelHost && (!configured || configured.includes("localhost"))
		? `https://${vercelHost}`
		: (configured ?? "http://localhost:3000");
