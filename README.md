# Rudro Chakraborty · Portfolio

A responsive, cosmic-dark portfolio built with React, Vite, Tailwind CSS v4, React Router, and Lucide icons. Includes `/`, `/about`, `/work`, project filtering and accessible detail dialogs, a collapsible skills tree, event journal, floating navigation dock, and orbital footer.

## Run locally

Requires Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. On Windows PowerShell, use `npm.cmd` if script execution policy blocks `npm.ps1`.

```sh
npm run build
npm run preview
```

The production output is `dist/`. Commit `package-lock.json` and use `npm ci` for reproducible installs.

## Deploy to Vercel

Import this folder as a Git repository in Vercel. Select **Vite**, use build command `npm run build`, and output directory `dist`. The included `vercel.json` routes direct `/about` and `/work` requests to the application. No API keys or environment variables are required. This project is prepared for deployment; it has not been published to a hosting account.

## Edit your content

Photo slots: set `profile.aboutPortrait` for the About card; it falls back to `aboutImage`, then `heroImage`, then an accessible placeholder if every image fails. The attached indoor portrait is stored at `public/images/about-portrait.jpg`. Existing slots remain available.

Set `profile.faviconImage` to a square PNG, JPEG, or self-contained SVG for a different tab photo. The static HTML fallback is `public/favicon.svg`, a rounded face crop of the new portrait. Run `node scripts/generate-favicon.mjs` after replacing its source photo to regenerate that fallback; increment the favicon URL query version if a browser retains an old cached icon. The favicon is shared across all routes.

Edit **`src/data/portfolioConfig.js`** for identity, links, projects, roles, events, and skills. Presentation is in `src/main.jsx`; the responsive visual system is in `src/styles.css`.

Both supplied portraits are in `public/images/`. Add actual project screenshots using the configured filenames (`proj-reconnect.png`, `proj-sanjeevani.png`, `proj-kaamconnect.png`, `proj-forgeai.png`, `proj-analytics.png`, and `proj-banking.png`). Illustrated project covers appear until these exist. They are not screenshots or claims about project UI.

Event photos use the paths declared in the event records, two per event. Missing files show a designed event summary. If one photo exists, it fills the available space. No awards or employment claims have been invented. Files are discovered at build time: rebuild after adding images. Runtime image load failures also fall back safely.

### Résumé and optional contacts

The résumé is included at `public/resume.pdf`, configured by `profile.cvUrl` and its `resume` getter. Set `profile.email` and `profile.x` only if desired; email copying and the X dock link appear automatically. Projects without supplied live URLs show details and a link to the GitHub profile, without inventing repository or demo URLs.

## Accessibility and interaction

- Semantic page sections, labeled navigation, a skip link, and visible keyboard focus.
- Native modal dialogs support Escape, focus containment, and focus restoration.
- Reduced-motion preferences disable animated transitions and scrolling.
- Mobile navigation and project/skills controls expose their state to assistive technology.
- The dock remains available at the footer, with space reserved below its content.

## Content sources and limitations

Personal/project/event information comes from the supplied brief. The supplied GitHub and LinkedIn URLs are linked directly. External profile and reference-site retrieval was unavailable during implementation, so those contents were not independently verified, and the design interprets the written brief rather than claiming a pixel-identical reference reproduction. Google Fonts enhance typography; local sans-serif and serif fonts provide fallbacks when offline.

## Verification performed

- Production bundle built successfully with `npm run build`.
- Dependency installation audit reported zero vulnerabilities.
- Local preview returned HTTP 200.
- Inspected the desktop hero and expanded skills tree, plus the 375px mobile hero.
- Verified mobile menu navigation to About, with no horizontal document overflow.
- Verified Work filtering to Systems and opening/closing the banking project dialog.
- Verified both skills-toggle states and all extended skills in the rendered page.
- No browser errors or warnings were recorded during these checks.

External demo availability and hosting deployment were not tested. Start the dev server with `npm run dev` when you want to preview the site again.


## Animated portfolio update

All ten event photographs are included: HackNex (2), IEM Hacktoberfest (2), Build with AI (1), Hyperfusion (3), and Crazy Build (2). Open any photograph for the keyboard-accessible gallery (arrow keys and Escape). Continuous motion can be paused with the Motion control; system reduced-motion preferences are respected.

The résumé is included at `public/resume.pdf`; LeetCode links point to https://leetcode.com/u/RUDROO/. Edit profile, project URLs/thumbnails, and event photo arrays in `src/data/portfolioConfig.js`. Project thumbnails fall back to illustrative covers until supplied. Original full-resolution event photos are preserved.


Latest refinements: corrected 36-hour HackNex and merged AKI HACKS event, unnumbered About cards, ordered experience roles, section-aware cursor, and draggable globe (arrow keys also supported). CV and LeetCode are configured. Run npm run dev, then check the printed localhost URL.

## December 2026 UX refinements

The hero uses near-white display lettering with a pale cream highlight, a centered elbow-length portrait fade, and separate space for the biography. Selected work now follows the hero; project cards indicate demo availability. Missing project screenshots still use illustrative covers while preserving all configured image slots. Galleries offer a readable loading-error state, and dialogs restore focus to their opener. Footer columns stack on smaller screens, and the globe caption stays below the rings.

The globe uses 2,967 sampled land points from public-domain Natural Earth coastlines, with spherical latitude/longitude projection and an accurately positioned Kolkata marker. It supports pointer capture, mouse/touch dragging, inertia, arrow keys, and a Home key / Locate Kolkata reset. Idle rotation and inertia stop for reduced-motion preferences or the Motion toggle. No external map service is loaded at runtime. Source attribution and regeneration details are in `src/data/landDots.LICENSE.md` and `scripts/generate-land.mjs`.

Run `npm test` for projection, hemisphere visibility, tilt bounds, identity/link constraints, and required asset checks. Run `npm run build` for the production bundle. Browser checks covered desktop (1440px), tablet (768px), mobile (390px), project filtering/dialogs, mobile navigation, hackathon galleries, expanded skills, globe dragging, and the motion pause control. Both supplied live demos and the local résumé returned HTTP 200 during this update.
