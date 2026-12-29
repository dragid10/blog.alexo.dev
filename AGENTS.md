# AGENTS.md

Guidance for AI coding agents working in this repository.

## Overview

Alex Oladele's personal site at alexo.dev — **Astro 7 (AstroPaper theme) + TinaCMS 3**, deployed
on Vercel (Cloudflare-proxied). Includes a link-in-bio home page, blog, speaker portfolio,
project showcase, and resume. Posts are plain markdown in `src/content/posts/`.
Alex drafts in Obsidian and lands content via `scripts/publish.sh` + PR (see
README). The Tina editor at `/admin` is view-only in practice (see Gotchas).

Note: `CLAUDE.md` is a symlink to `AGENTS.md` — edit `AGENTS.md` directly.

`main` is branch-protected: all changes land via PR.

## Commands

```bash
yarn dev          # tinacms dev + astro dev → http://localhost:4321 (+ /admin, Tina GraphQL on :4001)
yarn build        # tinacms build && astro check && astro build && pagefind (needs Tina Cloud env vars)
yarn build:local  # same without tinacms build (no cloud creds needed)
yarn lint         # eslint
yarn format       # prettier --write

./scripts/new.sh post     # scaffold a draft post (prompts, or flags: --title --description --tags)
./scripts/new.sh whats-up  # scaffold the next "What's Up With Alex?" volume (--vol --description --tags)
./scripts/new.sh opinion   # scaffold the next "Alex's Opinions" post (--num --description --tags)
./scripts/new.sh project  # scaffold a project card (--title --description --repo --status ...)
./scripts/new.sh talk     # add a speaking engagement to speaking.yaml (--year --event --talk ...)
./scripts/tag.sh           # interactive tag editor — pick source (Obsidian/repo), post, tags (requires gum)
./scripts/tag.sh <slug>    # jump straight to tagging a specific repo post
./scripts/audit-projects.sh [--write]  # check project card statuses against last-commit dates
./scripts/publish.sh <draft.md> [--publish] [--pr]  # move an Obsidian draft into the site:
                          # strips date prefix, copies/rewrites images (stripping their
                          # metadata incl. GPS; needs exiftool), lints wikilinks.
                          # Set BLOG_REPO_PATH env var to run it from outside the repo.
```

Node 24 via asdf (`.tool-versions`). Yarn classic 1.22.

## Architecture

- **Posts**: `src/content/posts/*.md` — schema in `src/content.config.ts`
  (title, description [required], pubDatetime, tags, ogImage…). Filename = URL slug
  (`/posts/<filename>/`). Drafts: `draft: true` or `_`-prefixed filename.
- **Projects**: `src/content/projects/*.md` — title, description, repo, demo, post, status,
  tags, stack, screenshots, pixelArt, added, order. `/projects/` groups them into Active /
  Maintained / Archived sections; each card links to its own page at
  `/projects/<filename>/` (`src/pages/projects/[slug].astro`).
- **Speaking data**: `src/data/speaking.yaml` — engagements list under `engagements` key
  (object root required by Tina). Speaking page renders them grouped by year.
- **Pages**: `src/content/pages/` — about.md, bio-short.md, bio-long.md, resume.md.
  Home page is `src/pages/index.astro`. Speaking/projects/resume pages are in `src/pages/`.
- **Site config**: `astro-paper.config.ts` (title, author, socials, features).
- **Tina**: `tina/config.ts` + `tina/collection/` (post.ts, project.ts, speaking.ts)
  mirror the Astro schemas — keep them in sync when changing schemas.
  `tina/__generated__/` is gitignored, regenerated on build. Saves from `/admin`
  are blocked by branch protection (intentional — see Gotchas).
- **RSS**: `src/pages/rss.xml.ts` (@astrojs/rss, includes `atom:link rel=self`).
  Canonical URL is alexo.dev/rss.xml; feed readers/TRMNL use
  feeds.alexo.dev/rss.xml (see Domains).
- **Domains**: `alexo.dev` is canonical (`site.url`). `blog.alexo.dev` and
  `www.alexo.dev` are attached to the same Vercel project and 301/308 to the apex
  via host-conditioned rules in `vercel.json`. Cloudflare proxies the zone; the
  apex is a flattened CNAME to Vercel. `feeds.alexo.dev` is DNS-only (NOT proxied,
  on purpose): Cloudflare bot protection 403s datacenter fetchers (RSS readers,
  TRMNL, validators), so feed consumers use feeds.alexo.dev/rss.xml straight from
  Vercel. Do not proxy it.
- **Redirects + headers**: `vercel.json` — host redirects (blog/www → apex),
  Ghost-era and Jekyll-era path 301s, cache headers (immutable for hashed assets),
  security headers (HSTS, nosniff, etc.), and `ignoreCommand` to skip rebuilds on
  non-site file changes.
- **Images**: `public/assets/uploads/` (referenced as `/assets/uploads/...`).
  Headshots in `public/` root and `public/assets/uploads/speaking/`.
  `public/content/images/` is the old Ghost image tree kept so legacy hotlinks
  resolve forever — do not delete or "clean up".
- **Nav**: Home, Blog (route stays `/posts/`), Speaking, Projects, About (text
  links) + Search, Theme toggle (icon buttons). Tags and Archives pages exist but
  are not in the nav. Nav labels live in `src/i18n/lang/en.ts`.
- **Scripts**: `scripts/new.sh` (scaffold post/whats-up/opinion/project/talk),
  `scripts/tag.sh` (interactive tag editor, requires `gum`), and
  `scripts/publish.sh` (import an Obsidian draft; honors `BLOG_REPO_PATH` env var).
  Plain bash, no dependencies beyond gum for tag.sh, flags documented in each
  file's header.
- **Opinion block**: `> [!opinion]` in any post renders as Alex's face and a speech
  bubble. "Alex's Opinions #N" posts use it, and it works mid-post too. It is a custom
  `rehype-callouts` type (`astro.config.ts`) styled in `src/styles/opinion.css`. Text
  after the marker replaces the "Alex's Opinion" label. The feed and email version has
  no callouts, so `src/utils/opinionCallout.ts` turns the marker into a bold label there.
- **Commit graph**: `src/components/CommitGraph.astro` — client-side fetch from
  jogruber API, theme-aware colors. Uses `astro:page-load` event to re-init after
  SPA navigation (Astro ClientRouter pattern).
- GA4: gtag in `src/layouts/Layout.astro` (G-08Y6JZGV0F).

## Configurable things

### Font

The site font is configured in `astro.config.ts` under the `fonts` array. To change it:

1. Update `name` to any Google Fonts name (e.g. `"Inter"`, `"IBM Plex Sans"`, `"JetBrains Mono"`)
2. Update `cssVariable` to match (e.g. `"--font-inter"`)
3. Update `fallbacks` (e.g. `["sans-serif"]` or `["monospace"]`)
4. Update the same variable name in three other places:
   - `src/styles/theme.css` — the `--font-app` value
   - `src/layouts/Layout.astro` — the `<Font cssVariable="...">` prop
   - `src/pages/og.png.ts` and `src/pages/posts/[...slug]/index.png.ts` — the `fontData["..."]` key

### Site title, description, socials

All in `astro-paper.config.ts`. Socials need a matching SVG icon in `src/assets/icons/socials/` (Tabler Icons format, 24x24, stroke-based).

### Speaking engagements

`src/data/speaking.yaml` — add new entries under `engagements`. The speaking page renders them automatically, grouped by year descending.

### Blog tags

Standard tag set lives in `scripts/tags.txt` (one per line). Use `./scripts/tag.sh`
to interactively tag posts. Tags are lowercase kebab-case in frontmatter and
display as-is on the site (slug-based dedup). Current standard tags:

| Category | Tags |
|----------|------|
| Format | `tutorial`, `opinion`, `reflection`, `til`, `project`, `speaking` |
| Topic | `python`, `devops`, `linux`, `open-source`, `hardware`, `web`, `productivity` |
| Series | `alexs-opinions`, `whats-up-with-alex` |
| Vibe | `slice-of-life`, `media`, `food`, `career`, `travel` |

To add a new tag: append it to `scripts/tags.txt` (alphabetical order).

### Projects

One markdown file per project in `src/content/projects/`. Schema: title, description, repo, demo, post, status, tags, stack, screenshots, pixelArt, added, order. The projects page shows three sections: Active, Maintained, Archived. Each is sorted newest first by `added` (the date the project was added to the site), with `order` breaking ties on the same day. Each card opens a detail page at `/projects/<filename>/`.

The detail page shows a screenshot gallery (`screenshots:` list of `src` + `alt`, optional `caption`; images go in `public/assets/uploads/projects/<slug>/`; clicking the big image opens it full size), an About section (the markdown body, falling back to `description` when the body is empty), "Built with" badges from `stack`, and buttons for the repo, demo, and write-up links. A project with no screenshots gets a single-column page. Set `pixelArt: true` for tiny screenshots (Pebble screens) so they scale up sharp instead of blurry. Portrait shots fill the frame best, so lead with a phone-sized one when you have it.

`status` is set by hand, using the date of the project's last commit:

- `active`: a commit within the last 6 months.
- `maintained`: last commit 6 to 18 months ago.
- `archived`: no commit in over 18 months, or explicitly declared archived (an explicit declaration wins regardless of dates).

Bot commits (Dependabot and similar) don't count.

Statuses drift as time passes. `./scripts/audit-projects.sh` (needs an authenticated `gh`) compares each card with its repo's last commit and lists the ones that should change; `--write` updates them. A card already marked `archived` is never changed by the script; if it has a commit in the last 6 months, the script suggests unarchiving it. Cards without a `repo:` link are skipped unless their repo is listed as `<card-slug> <owner>/<repo>` in `scripts/project-repos` (for private repos that aren't linked from the site).

A pre-commit hook (`scripts/audit-projects-hook.sh`) runs `--write` whenever a commit adds, removes, or renames a project card. If any status changes, the commit stops so the changes can be reviewed, staged, and committed again. It lets the commit through with a warning when `gh` is missing, logged out, or offline. Skip it with `SKIP=audit-projects`.

## Gotchas (hard-won, do not relearn)

- `@tinacms/cli` hoists old deps to root with yarn 1; `zod@^4` is a direct
  devDependency so Astro's prerender resolves zod 4 at the root. Don't "clean up".
  Since the 2026-07 security remediation, cli's vite is forced to 7.3.x via
  `resolutions`, so Tailwind now runs via `@tailwindcss/vite` in `astro.config.ts`
  (Astro 7 no longer picks up `postcss.config.js`).
- **Security resolutions block** in `package.json` pins many transitive deps
  (react-router 8 + react-router-dom 7 under the Tina admin, vite/esbuild under
  `@tinacms/cli`, etc.). When bumping `tinacms`/`@tinacms/cli`, re-check whether
  each pin is still needed (`yarn audit`). Don't use `yarn upgrade`: yarn 1
  writes some resolution names into `dependencies` (it swapped `js-yaml` 5 for
  3); run it, restore `package.json`, then `yarn install`. Known residuals are
  build and admin tooling only (zod 3 and katex under `tinacms`,
  altair-express-middleware under `@tinacms/cli`, css-what under svgo,
  postcss-selector-parser under `@tailwindcss/typography`).
- `tsconfig.json` excludes `public/admin`, `tina/__generated__`, `vendor` —
  `astro check` OOMs or errors on generated/vendored files otherwise.
- Tina Cloud env vars on Vercel are type "sensitive" (`vercel env pull` shows them
  empty — expected; builds get real values).
- Local Tina codegen without cloud creds: `npx tinacms build --local --skip-cloud-checks --skip-indexing`.
- **Tina lock file after schema changes**: `tina/tina-lock.json` must be rebuilt
  when collections change. The cloud build needs creds we don't have locally.
  Workaround: run local tina build, then rebuild the lock from generated files:
  `node -e "const s=require('./tina/__generated__/_schema.json');const g=require('./tina/__generated__/_graphql.json');const l=require('./tina/__generated__/_lookup.json');require('fs').writeFileSync('tina/tina-lock.json',JSON.stringify({schema:s,lookup:l,graphql:g}))"`
  Then commit and push. After pushing, refresh the branch at app.tina.io → Branches.
- Don't use `text-muted` for text that needs to be readable (descriptions, subtitles,
  captions). Use `opacity-75` or `opacity-60` instead — `text-muted` is too low
  contrast in both themes.
- **Vercel redirect sources**: `/:path*` does NOT match `/` or any path with a
  trailing slash (Astro's canonical URL style). Use `/:path(.*)` for catch-alls
  and `:slug(.*)` for prefix matches, with `:path` / `:slug` in the destination.
- `main` is branch-protected (ruleset "Lock Main branch"), which blocks Tina
  `/admin` saves (PUT errors). DECIDED 2026-06: leave it that way. Editorial
  Workflow needs a business plan and a protection bypass for the Tina app is a
  security risk Alex rejected. Content edits go through Obsidian/scripts/PRs;
  do not "fix" Tina saves by weakening the ruleset.
- **PWA cache busting**: When changing CSS, JS, layouts, or site theme, bump
  `CACHE_NAME` in `public/sw.js` (e.g. `"alexo-v1"` → `"alexo-v2"`). This
  forces returning visitors to re-download cached assets. **Not needed** for new
  blog posts or content edits (network-first HTML handles those). Forgetting to
  bump means returning visitors see stale styles/scripts until they clear their
  browser cache. When in doubt, bump it — the cost is one full re-cache, which
  is cheap.
- Pre-commit hooks (`pre-commit install` once): gitleaks, 2MB file guard
  (`public/content/images/` exempt), yaml/json checks, whitespace fixers, and the project status audit (see Projects). The
  whitespace fixer rewrites `tina/tina-lock.json` trailing newline — harmless.
- RSS/Buttondown email rendering has its own quirks and gotchas (separate
  markdown-it pass, embed cards, image handling). See local notes / agent
  memory — not documented here (see `AGENTS.local.md`).
- `patches/remark-link-card-plus+0.9.1.patch` makes embed cards fault-tolerant.
  Upstream runs all of a page's card transformers under `Promise.all` and calls
  `fetch` for the Google favicon fallback with no error handling, so a single
  unreachable URL drops **every** card on that page (the plugin logs the error
  and returns the tree with the remaining cards unspliced). The patch switches
  to `Promise.allSettled` and catches the favicon fetch, so one bad link costs
  only its own card. Sites that 403 build-machine fetches (Printables, for one)
  hit this on every build. Re-check the patch when bumping the plugin.
- Vercel restores Astro's content store from the previous deployment's build
  cache. A change to *how* markdown renders (a remark plugin patch or config
  change) with no change to the post files themselves will silently ship the
  previously cached HTML — the plugin never re-runs, and the build log shows
  `Synced content` with none of the plugin's usual output. Content edits are
  safe, since editing a post invalidates its own cache entry. To force a real
  re-render, deploy with the build cache skipped:
  `vercel deploy --prod --force` (`vercel redeploy` has no such flag).
