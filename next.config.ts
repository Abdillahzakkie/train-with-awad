import type { NextConfig } from "next";

// The clients' Sunday check-in form lives on the owner's current site. Before
// trainwithawad.com moves here, set CHECKIN_URL to that form's own address: the
// default is skipped on that domain so the link cannot redirect to itself.
const CHECKIN_URL = process.env.CHECKIN_URL;

const nextConfig: NextConfig = {
	// styled-components needs the SWC transform for SSR and stable class names.
	// displayName stays on in development only to keep the production bundle lean.
	compiler: {
		styledComponents: {
			displayName: process.env.NODE_ENV === "development",
			ssr: true,
		},
	},
	// Hidden from search engines until launch. Set SITE_INDEXABLE=true and redeploy
	// to lift it. robots.txt stays open so crawlers can read this header.
	async headers() {
		if (process.env.SITE_INDEXABLE === "true") return [];
		return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
	},
	async redirects() {
		return [
			{ source: "/contact", destination: "/apply", permanent: false },
			{ source: "/testimonials", destination: "/results", permanent: false },
			{ source: "/legal", destination: "/privacy", permanent: false },
			// Links the owner's clients already have.
			{ source: "/privacy.html", destination: "/privacy", permanent: false },
			{ source: "/terms.html", destination: "/terms", permanent: false },
			{ source: "/in-person-terms.html", destination: "/in-person-terms", permanent: false },
			CHECKIN_URL
				? { source: "/checkin", destination: CHECKIN_URL, permanent: false }
				: {
						source: "/checkin",
						missing: [{ type: "host", value: "(?:www\\.)?trainwithawad\\.com" }],
						destination: "https://trainwithawad.com/checkin",
						permanent: false,
					},
		];
	},
};

export default nextConfig;
