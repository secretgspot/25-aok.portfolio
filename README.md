# AOK Portfolio

[25-aok-portfolio.vercel.app](https://25-aok-portfolio.vercel.app)

A work-first portfolio built as a vitrine: near-black ink, cool paper, and a fine
9px dot grid, with every project presented as a full-width plate of real screenshots
and a four-part case
study. The home hero rotates through the four builds on each load (never the same one
twice in a row), while link previews keep Cariari Agency as the flagship. The
136-mark logo easter egg is still here, but it is no longer the front door.

## Tech stack

- [SvelteKit](https://svelte.dev/docs/kit) 3 + Svelte 5 (runes)
- [Vite](https://vite.dev) 8
- [Open Props](https://open-props.style) design tokens
- Alegreya (display) + Alegreya Sans (body) via Fontsource
- [Nodemailer](https://nodemailer.com) for the contact form (Gmail SMTP)
- Playwright + Sharp for automated screenshots and logo normalization

## Requirements

- Node.js 24 or newer (`engines.node` is `>=24`, matching the Vercel runtime)

## Commands

```bash
npm install
npm run dev        # dev server
npm run check      # svelte-check + generated types
npm run build      # production build
npm run preview    # preview the production build
npm run verify     # Playwright checks against the running preview
npm run screenshots
npm run normalize:logos
```

`npm run verify` expects `npm run preview` to be running on
`http://localhost:4173` (override with `BASE_URL`). It checks the header and
settings, the featured build and work plates, every detail page's case study and
live-preview facade, the sitemap, mobile overflow, and dark mode, and writes
screenshots to `.verify-shots/`.

## Environment variables

Copy `.env.example` to `.env` and fill in a Gmail address and an
[app password](https://support.google.com/accounts/answer/185833):

```dotenv
SMTP_USER=you@gmail.com
SMTP_PASS=your-google-app-password
```

`VITE_GOOGLE_EMAIL` / `VITE_GOOGLE_EMAIL_PASSWORD` are still read as a fallback so
older deployments keep working. Variables are declared in `src/env.js` and read on
the server through `$app/env/private`.

## Project data

`src/lib/projects.json` holds presentation and case-study copy:

```json
{
	"title": "Cariari Agency",
	"slug": "cariari-agency",
	"url": "https://25-cariari-agency.vercel.app",
	"logo": "/logos/projects/cariari-agency.webp",
	"darkMark": false,
	"summary": "A map-first property platform for Cariari, Costa Rica — built to list from the field and browse by location.",
	"details": {
		"client": "Cariari Agency",
		"technologies": ["SvelteKit", "Svelte 5", "Supabase", "MapLibre", "Nodemailer"],
		"role": "Design & development",
		"kind": "Client work",
		"brief": "Cariari Agency sells property in Cariari and La Asunción de Heredia, where location is the first thing buyers ask about.",
		"approach": "Lead with the map, not the list. Filtering, previews, and detail all orbit a live MapLibre map.",
		"built": "A SvelteKit and Supabase platform with map browsing, field listing tools, printable QR flyers, and a public listings API.",
		"outcome": "One system now covers the whole arc: capture, publish, print, and receive the inquiry in the same place.",
		"capabilities": ["Map-first search", "Field listing flow", "Printable QR flyers", "Public listings API"]
	}
}
```

`role`, `kind`, `brief`, `approach`, `built`, `outcome`, and `capabilities` are
optional, but the detail route expects the narrative fields to make the case study
useful. Keep them evidence-based; do not invent metrics or testimonials.
`darkMark: true` lifts a project mark in dark mode when its ink would otherwise
disappear on the page.

Project logos live in `static/logos/projects/` as 256×256 WebP on transparent
backgrounds and sit directly on the page background. `npm run normalize:logos`
trims the transparent padding from every mark (project set and the 136 header
variants), centers it on a square with a 4% margin, and writes it back, so the
artwork fills its box instead of floating in empty canvas. Dates are kept out of
project copy on purpose: each build is maintained, so a hardcoded year ages it.
The optional lineage is the one place where real historical years belong.

### Optional lineage

A project can carry a `lineage` block when it has an honest older life. The
detail route renders it after the case study and before prev/next; projects
without the block render nothing, so it can be added later without touching the
component:

```json
"lineage": {
	"eyebrow": "Lineage",
	"title": "Three eras, one promise.",
	"intro": "The design barely moved. The engine did.",
	"entries": [
		{
			"year": "2019–2020",
			"name": "San José Pintor",
			"platform": "Vue → Svelte + Sapper",
			"note": "Two builds, one identity: a Vue 2 site, then a server-rendered Svelte rebuild.",
			"changes": [
				"2019 — AngularJS replaced by Vue 2, Vue Router, and Vuex; five routes load as lazy chunks.",
				"2019 — A working estimator added to the home page; the quote form moved to Google Apps Script.",
				"2020 — Vue replaced by Svelte 3 and Sapper; pages render on the server, with the locale resolved before first paint."
			],
			"kept": "The $5/m² starting price and the ES/EN switch.",
			"image": "/lineage/painter/2020.webp",
			"alt": "The 2020 San José Pintor homepage in Svelte."
		},
		{
			"year": "2022",
			"name": "Painting Cariari",
			"platform": "SvelteKit",
			"note": "Seven routes became one scroll page.",
			"changes": [
				"Residential, commercial, about, and booking folded into the home page.",
				"The estimator moved from room dimensions to direct square metres.",
				"The quote form became an inline section."
			],
			"kept": "The estimator, the quote form, and the ES/EN switch.",
			"image": "/lineage/painter/2022.webp",
			"alt": "The 2022 Painting Cariari homepage."
		}
	]
}
```

`year`, `name`, and `platform` are required. `image` is a real capture, `mark` is
the historical artwork, and the component falls back from image to mark to an
oversized year, so an era without a working build or a usable capture still
appears. `changes` is the evidence: concrete routes, features, or stack changes
that the old repository can prove. `kept` is the one line that shows continuity.
A `year` can be a range such as `2019–2020`; the rail stacks the two years, and
the capture shows the later state while `changes` carries the migration. Each era
renders as a full-width row (year and stack, capture, documentation) and collapses
to one column below 60rem. Put past-era assets in `static/lineage/<project>/`;
the current entry can point at the generated project screenshot, so it stays live.
Keep screenshots as WebP captures and marks as transparent WebP. `invertOnDark` is
only for black artwork that would vanish on ink, such as the early San José Pintor
brush.

Screenshots are **not** stored in this file — they are generated.

## Brand mark

`static/logos/` holds the 136 AOK variants. The header mark links home; on `/` a
click shuffles to another variant (the easter egg), while every other page uses it
to navigate home. The anchor carries the hidden `AOK — Design & development` text
for crawlers, so the brand stays readable to search engines without a visible
wordmark. Appearance and sound live in the separate settings trigger, not behind
the mark. Marks are deepened in light mode so they read on bone; on ink they keep
their original color, with a small brightness lift for the darkest variants. No
tile or shadow sits behind a mark.

## Sound and haptics

Sound effects and haptics are **off by default** and saved per device in
`localStorage`. Every link, button and form field has a cue, and the two modules
share one vocabulary so the sound and the buzz always match:

| Interaction | Sound | Haptic |
| --- | --- | --- |
| Section links, back, pagers, back-to-top | `swipe` | `swipe` |
| Project entries (plates and featured) | `card` | `basic` |
| Brand mark | `logo` | `logo` |
| Settings, theme, device and form-field clicks | `tick` | `tick` |
| Outbound project link | `click` | `click` |
| Open live preview | `live_instance` | `live_instance` |
| Close live preview | `close` | `close` |
| Send message | `send` | `send` |
| Message sent | `success` | `success` |
| Form error | `warning` | `warning` |

The submit button's cue fires from the form submit handler, so pressing Enter gets
it too. Enabling either switch confirms immediately with a chime or buzz so the
setting can be verified on the spot.

Web Audio is unlocked on the first gesture (Safari and iOS refuse to start audio
outside one). Haptics use the Vibration API, which only exists on Android-class
browsers with a vibration motor — iOS Safari and desktops cannot vibrate, and the
settings panel says so. On iPhone, the silent switch also mutes Web Audio.

## Screenshots

`scripts/capture-screenshots.js` visits every project URL with Playwright, captures
desktop, full-page desktop, tablet, and mobile views, converts them to AVIF + WebP
with Sharp, and writes the manifest at `src/lib/screenshots.generated.json`.

```bash
npx playwright install chromium   # once per machine
npm run screenshots               # all projects
npm run screenshots -- --only=cariari-agency
```

Commit the generated images and manifest so deploys do not need a browser. The
`Screenshots` workflow refreshes them weekly. Detail pages use the desktop and
mobile captures as the poster of the live hero frame, then swap that frame for
the deployed site on demand — same interaction, one memorable moment. Components
fall back to a gradient + logo panel when a project has no screenshots yet.

## Deployment

The app deploys to Vercel with `@sveltejs/adapter-vercel` (`nodejs24.x`). Detail
pages and `sitemap.xml` are prerendered at build time; the home page is
server-rendered because it hosts the contact form action.

Set `SMTP_USER` and `SMTP_PASS` in the Vercel project before deploying.
