# Handoff — TrainwithAwad

The entry point for a fresh session. For the full design and conventions, read
`docs/ARCHITECTURE.md`; for the approved screens, see `design/mockups/`.

## What this is

The marketing site for a fitness coach, built as one Next.js App Router app:
admin-editable pages, a six-step coaching application, and an ebook catalogue
that sells through Payhip. White background, black text and buttons; red is for
form errors only.

## Run it locally

1. Start the shared Docker MongoDB (host port 27018). This project uses its own
   database, `train-with-awad`.
2. Copy `.env.example` to `.env.local`. The defaults point Mongo at 27018 and use
   a placeholder email key, which makes the app skip real sends.
3. Install and run:

   ```bash
   pnpm install
   pnpm dev
   ```

   Open http://localhost:3000.

With a placeholder key, email sends are logged instead of sent.

## Scripts

| Script                      | What it does                                                                |
| --------------------------- | --------------------------------------------------------------------------- |
| `pnpm dev`                  | Development server                                                          |
| `pnpm build` / `pnpm start` | Production build and serve                                                  |
| `pnpm ts.check`             | `tsc --noEmit`                                                              |
| `pnpm lint` / `pnpm format` | Biome check / format (pinned 1.9.4)                                         |
| `pnpm test`                 | Vitest unit and integration tests                                           |
| `pnpm e2e`                  | Playwright route smoke (dev server on port 3100, throwaway `-e2e` database) |

## Layout

- `src/app` — routes. `(site)` holds the public pages; `api/leads` receives an
  application; `api/admin` and `api/auth` serve the admin.
- `src/components`, `src/layouts` — the styled-components UI kit and site chrome.
- `src/content` — the shipped copy (`defaults.ts`, `legal.ts`), the application
  questions (`application.ts`), and the Payhip links (`ebooks.ts`). The database
  holds the live copy; `withDefaults()` adds what a stored page lacks and never
  overwrites a stored field.
- `src/server` — config, db, models, zod validators, services.
- Images and videos: any asset field takes either, and `components/Media` renders
  whichever the link is. `libs/MediaField` is the admin picker. Files over 4 MB go
  from the browser straight to storage with a signed ticket, because the host caps
  a request body at 4.5 MB. ImageKit needs `IMAGEKIT_PUBLIC_KEY`; an S3 bucket
  needs a CORS rule that allows PUT.
- Pricing zones: `content/zones.ts` picks a zone from the host's
  `x-vercel-ip-country` header and swaps the online coaching prices by package
  name. Visitors cannot switch zone and are not told zones exist, so keep prices
  out of shared text such as the FAQ and terms. Admin: Pricing zones, under the
  coaching plans permission.
- Uploads go to the `trainwithawad` folder. Files in the old `uploads` folder still
  work, and Media offers to move them. Preview and production share one ImageKit
  account, so move, rename and delete from production only.
- Renaming a media file changes its link. `server/services/media` moves the file
  and updates the pages, ebook covers and logo that use it. Anything new that
  stores a media link must be added there.
- `/checkin` is the clients' weekly form. Its questions are in `content/checkin.ts`
  and share `libs/Questions` with the application form. Answers land under
  Check-ins in the admin (the enquiries permission); the email carries only a name.
- Admin lists (ebooks, testimonials, FAQ, plans, zones) are one screen,
  `libs/AdminCollection`; each page supplies its fields and checks. Pages and
  Settings save through one bar, `AdminSaveBar`. `libs/adminContext` holds who is
  signed in, what they may change, and the message shown after an action.
- `src/styles` — design tokens in `global.ts`, JS-read values in `colors.ts`.

## Testing notes

Tests never touch the app database. Unit tests run against placeholder config;
integration tests create a unique throwaway database (`train-with-awad-itest-*`)
and drop it in teardown. The e2e run uses `train-with-awad-e2e` and drops it in
global teardown.

## Launch checklist

- Verify a sending domain in Resend, set the "From email" in the admin under
  Settings, and send a test application.
- Set `WEBAUTHN_RP_ID` and `WEBAUTHN_ORIGIN` to the new domain, then add passkeys
  again.
- Set `SITE_INDEXABLE=true` and redeploy to let search engines in.
- Keep health answers out of emails, logs, and any analytics. The privacy policy
  says the site sets no cookies of its own.

## Git

Work is on the `feat/app-implementation` branch. There is no remote yet, so open
a pull request once one is added; do not merge to the default branch directly.
