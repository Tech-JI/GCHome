# GCHome

A navigation website for students at Shanghai Jiao Tong University Global College.

The initial site displays only **GCHome** in the center of the page. The shared layout, bilingual routes, styles, and resource types are ready for further development. All development discussions, code comments, and documentation use English; the website supports Chinese and English.

## deps

### Astro

link: [Astro](https://astro.build/)

Astro builds pages from `.astro` components and outputs static HTML, CSS, and assets. GCHome uses static output, so the initial page needs no server-side application or browser JavaScript.

**Astro turns the files in `src/` into a deployable website in `dist/`.**

### TypeScript

link: [TypeScript](https://www.typescriptlang.org/)

TypeScript provides shared types for site configuration, translations, and future navigation resources. The project uses Astro's strict TypeScript configuration and `astro check`.

### pnpm

link: [pnpm](https://pnpm.io/)

Use **Node.js 22.23.1** and **pnpm 11.22.0**. Their versions are recorded in `.node-version` and `package.json`. Commit `pnpm-lock.yaml` when an approved dependency change is ready for review.

### Cloudflare Workers / Pages

links: [Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/) / [Cloudflare Pages](https://pages.cloudflare.com/)

Cloudflare serves Astro's generated `dist/` directory. `wrangler.jsonc` prepares the project for Workers Static Assets; the same build output can also be used with Pages. No Worker API, database, account system, or deployment credentials are included.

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

   Open the local URL shown in the terminal. Both language routes currently display the same `GCHome` heading, with the appropriate HTML language and page description.

3. Find the relevant file before making a change:

   ```text
   .github/
     CODEOWNERS                Review ownership
     workflows/checks.yml      Type checks and production build
   public/                     Files copied directly into the build
   src/
     components/Home.astro     Current centered heading; future homepage UI
     config/site.ts            Shared site name and configuration
     data/resources.ts         Empty, typed resource list
     i18n/index.ts             Supported locales, metadata, and locale paths
     layouts/BaseLayout.astro  Shared HTML document and metadata
     pages/
       index.astro             Chinese homepage: /
       en/index.astro          English homepage: /en/
       404.astro               Static fallback page
     styles/
       tokens.css              Shared colours, typography, and spacing
       global.css              Site-wide base styles
     types/resource.ts         Bilingual navigation resource interface
   astro.config.mjs            Static build configuration
   pnpm-workspace.yaml         Package settings and native build permissions
   tsconfig.json               Strict TypeScript configuration
   wrangler.jsonc              Cloudflare static asset configuration
   ```

4. To add a page, create a file in `src/pages/`, wrap its content in `BaseLayout`, and provide its locale. For example, a future Chinese guide would use `src/pages/guide.astro`; its English counterpart would use `src/pages/en/guide.astro`. Put shared UI in `src/components/` rather than duplicating it across language routes.

5. To add translated text, extend `src/i18n/index.ts`. To add future navigation data, extend `src/types/resource.ts` as needed and populate `src/data/resources.ts`. Resource titles and descriptions have both `zh` and `en` fields. Adding data does not render it automatically; the homepage UI and data validation are left for their respective contributors to implement.

6. Check types, build the static site, and preview the production output:

   ```sh
   pnpm check
   pnpm build
   pnpm preview
   ```

   GitHub Actions runs the same type check and build on PRs and pushes to `main` once these changes have been approved and pushed. Build output is generated in `dist/` and should not be committed.

7. Before a future deployment, validate the Cloudflare package without publishing:

   ```sh
   pnpm deploy:dry-run
   ```

   For Workers, connect the approved repository in Cloudflare, use `main` as the production branch, set the build command to `pnpm build`, and the deploy command to `pnpm exec wrangler deploy`. Enable branch previews separately. For Pages, use build command `pnpm build` and output directory `dist`. Match the build environment's Node.js and pnpm versions to this repository.

   An authorised maintainer can also run `pnpm deploy` after Cloudflare authentication and explicit deployment approval. This command publishes the site; it is not part of normal local development or CI. Keep credentials out of source control.

8. Work on a feature branch and submit changes through the team's review process. Keep commits, pushes, merges, deployments, and GitHub rule changes subject to the project owner's explicit approval. Navigation, search, favourites, resource verification, and the full visual design are left for subsequent contributors.
