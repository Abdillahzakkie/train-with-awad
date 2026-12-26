"use client";
import { createGlobalStyle } from "styled-components";
import { TW_ACCENT, TW_BG } from "@/styles/colors";

// Design tokens as CSS custom properties, prefix --tw-. No ThemeProvider: server
// components read these too. Black on white, to match trainwithawad.com.
export const GlobalStyle = createGlobalStyle`
	:root {
		--tw-bg: ${TW_BG};
		--tw-surface: #ffffff;
		--tw-surface-2: #f4f4f2;

		--tw-text: ${TW_ACCENT};
		--tw-text-2: #4d4d4a;
		--tw-text-3: #4d4d4a;

		--tw-accent: ${TW_ACCENT};
		--tw-accent-ink: #ffffff;
		--tw-accent-wash: #dcdcd8;

		--tw-line: #dcdcd8;
		--tw-line-2: #4d4d4a;

		--tw-ok: #000000; --tw-ok-bg: #f4f4f2;
		--tw-warn: #000000; --tw-warn-bg: #f4f4f2;
		--tw-info: #000000; --tw-info-bg: #f4f4f2;
		/* Red is for form errors only. */
		--tw-danger: #b3261e; --tw-danger-bg: #fdeceb;

		--tw-radius-sm: 10px;
		--tw-radius: 14px;
		--tw-radius-lg: 18px;
		--tw-radius-pill: 999px;

		--tw-card-bg: #f4f4f2;

		--tw-pad: 20px;
		--tw-gap: 16px;
		--tw-fs: 16px;
		--tw-fs-sm: 14px;
		--tw-fs-lg: 20px;
		--tw-fs-xl: 28px;
		--tw-ctl-h: 48px;
		--tw-maxw: 1120px;
	}

	/* The desk density: more room and a bigger display scale from tablet up. */
	@media (min-width: 768px) {
		:root { --tw-pad: 24px; --tw-gap: 20px; --tw-fs-lg: 22px; --tw-fs-xl: 44px; }
	}

	*, *::before, *::after { box-sizing: border-box; }
	html, body { margin: 0; padding: 0; }
	html { color-scheme: light; accent-color: var(--tw-accent); scroll-behavior: smooth; }
	body {
		background: var(--tw-bg);
		color: var(--tw-text);
		font: 16px/1.55 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
			"Helvetica Neue", Arial, "Noto Sans", sans-serif;
		-webkit-font-smoothing: antialiased;
		text-rendering: optimizeLegibility;
	}
	a { color: inherit; }
	img, svg { display: block; max-width: 100%; }

	/* Focus-visible ring on every control (ARCHITECTURE.md §7). */
	:focus-visible { outline: 2px solid var(--tw-accent); outline-offset: 2px; }

	@media (prefers-reduced-motion: reduce) {
		*, *::before, *::after {
			animation-duration: .01ms !important;
			animation-iteration-count: 1 !important;
			transition-duration: .01ms !important;
			scroll-behavior: auto !important;
		}
	}
`;
