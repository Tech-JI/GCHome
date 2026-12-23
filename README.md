# GCHome

GCHome is the bilingual campus portal for SJTU Global College students. It combines a service directory, on-device preferences, and the GC and SJTU calendars. TechJI's Guide and Atlas handle tutorials and course discussions.

## deps

### Astro

link: [Astro](https://astro.build/)

Astro builds pages from `.astro` components and outputs static HTML, CSS, and assets. GCHome uses static output, with client-side search, an interactive drawing, and local preferences.

**Astro turns the files in `src/` into a deployable website in `dist/`.**

### TypeScript

link: [TypeScript](https://www.typescriptlang.org/)

TypeScript provides shared types for site configuration, translations, and future navigation resources. The project uses Astro's strict TypeScript configuration and `astro check`.

### pnpm

link: [pnpm](https://pnpm.io/)

Use **Node.js 22.23.1** and **pnpm 11.22.0**. Their versions are recorded in `.node-version` and `package.json`. Commit `pnpm-lock.yaml` when an approved dependency change is ready for review.

### Cloudflare Workers / Pages

links: [Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/) / [Cloudflare Pages](https://pages.cloudflare.com/)

Cloudflare serves Astro's generated `dist/` directory. The [dining Worker](services/dining.mjs) handles anonymous requests to `/api/dining/` for Minhang dining halls and their sections. Astro uses the same handler for development and preview. Static hosting alone requires a separate route for this API.

**Build the site locally, then deploy its static output after deployment approval.**

## URL

Local development:

- Chinese: [http://localhost:4321/](http://localhost:4321/)
- English: [http://localhost:4321/en/](http://localhost:4321/en/)

Production URL: **not configured**. No public deployment or custom domain has been created for this scaffold.

## How to use

1. Install the Node.js and pnpm versions listed above, then install dependencies:

   ```sh
   pnpm install --frozen-lockfile
   ```

2. Start the local development server:

   ```sh
   pnpm dev
   ```

   Open the local URL shown in the terminal. Use `/` and `/en/` for the two languages. Press / to search or open a directory hash such as `/#digital`.

3. Edit [resources.json](src/data/catalog/resources.json) using [Resource](src/types/resource.ts). IDs are stable across locales and updates. A portal opens a fallback page, an app entry describes a task in My SJTU, and a WeChat entry exposes an identifier. Use `pending` and null verification dates until someone reviews the destination. `user-provided-planning-brief` identifies requests without a public source. Archive outdated records and keep aliases on replacements. Shortcuts support direct web links and the built-in dining crowd levels dialog.

4. Update [calendar.ts](src/data/calendar.ts) from both columns of the linked college PDF. Term boundaries use Mondays. Event end dates are exclusive. Check the first and last teaching week, recesses and the out-of-range state. Inspect both generated ICS files. Use a reachable host for external subscriptions.

5. Edit the shared [homepage](src/components/Home.astro), [browser behavior](src/utils/portal.ts) and [styles](src/styles/portal.css). The [building](src/components/illustrations/longbin.ts) uses hand-drawn coordinates. The scene projects them onto a canvas, caches stationary geometry and pauses offscreen. The bundled Maple Mono NF CN unhinted v7.9 web fonts contain subsets of regular and bold. Regenerate them using FontTools with WOFF2 support when adding new glyphs. Keep the accompanying license.

6. Run `pnpm check` for data validation and Astro diagnostics. Then run `pnpm build` and `pnpm preview`. Test both languages at phone and desktop widths, saved links, keyboard search, color themes and reduced motion. To check availability separately, run `pnpm check:links` with curl installed. It follows public redirects and exits nonzero on HTTP errors or connection failures. Review login responses manually. It never updates the verification fields.

7. Before a future deployment, validate the Cloudflare package without publishing:

   ```sh
   pnpm deploy:dry-run
   ```

   For Workers, connect the approved repository in Cloudflare, use `main` as the production branch, set the build command to `pnpm build`, and the deploy command to `pnpm exec wrangler deploy`. Enable branch previews separately. For Pages, use build command `pnpm build` and output directory `dist`. Match the build environment's Node.js and pnpm versions to this repository.

   An authorised maintainer can also run `pnpm deploy` after Cloudflare authentication and explicit deployment approval. This command publishes the site; it is not part of normal local development or CI. Keep credentials out of source control.

8. Work on a feature branch and submit changes through the team's review process. Keep commits, pushes, merges, deployments, and GitHub rule changes subject to the project owner's explicit approval.
