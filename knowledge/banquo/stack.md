# Banquo Stack and Build Rules

Always loaded. Read before touching any code in this repo.

## The stack

- React 18, loaded as UMD from unpkg. There is no `import` or `require` in app code.
- JSX compiled by Babel standalone in the browser for `index.html` (development), and by `@babel/cli` with `@babel/preset-react` (pragma `React.createElement`) for `index.production.html` (production build).
- Tailwind from the CDN (`cdn.tailwindcss.com`), plus `style.css` for theme tokens and custom classes.
- React Router v5 (5.3.4 UMD) with `HashRouter`. URLs look like `/#/productions/123`.
- Chart.js 4.4.0, PapaParse (local `papaparse.min.js`), SheetJS (xlsx 0.18.5), Lucide icons, all from CDNs except PapaParse.
- Supabase JS 2.121.0 (UMD from jsDelivr, exposes `window.supabase`) for cloud sign in. Part of the Committed "Cloud saving" initiative. Its settings live in `src/services/cloudConfig.js` (public project address and publishable key only, never the secret key).
- No TypeScript, no bundler, no backend. All data lives in the browser's localStorage. See `data-contract.md`.

## Wiring rule: every new file needs two script tags

Every component or service is a plain `<script>` tag. A new file does nothing until it is wired in.

1. Add a tag to `index.html`. Components written in JSX use `type="text/babel"`. Plain services and utilities use a normal `<script>` tag.
2. Add a tag to `index.production.html`, pointing at the compiled `.js` output (the build keeps file extensions, so `.jsx` stays `.jsx`). No `type="text/babel"` there.
3. Put each tag in dependency order: a file must load after every file it uses. Services and utilities first, then shared components, then views, then `src/app/App.jsx` last.

### Globals via `window`

There are no modules. Each file exposes what others need on `window`, for example `window.USER_ROLES = USER_ROLES;` or `global.authService = {...}` inside an IIFE. Other files read `window.authService`, `window.GhostLightLogo` and so on. Use optional chaining (`window.showToast?.(...)`) when a global might not be loaded.

## Build

- Local: `npx http-server . -p 8080`, then open `http://localhost:8080`. This serves `index.html` and compiles JSX in the browser.
- Production: `npm install`, then `npm run build`. It runs `clean` (delete `dist/`), `compile` (Babel on `script.js` and `src/` into `dist/`) and `copy-assets` (copies `index.production.html` to `dist/index.html`, plus `style.css` and `papaparse.min.js`). Preview with `npm run serve`.
- `src/components/_disabled/` is excluded from the build (`--ignore 'src/components/_disabled/**'`) and has no script tags. Files there are parked, not live.

## Constraints

- No TypeScript, bundler, npm runtime dependency or backend without a Committed ticket. `devDependencies` used only by the build are fine.
- No responsive Tailwind modifiers (`sm:`, `md:`, `lg:`) in app screens during Phase 1. The app is desktop first. The marketing `.html` pages in the repo root are responsive and exempt.
- Do not move or rename `.html` files in the repo root. Live share links point to them.
- Do not touch `gate.html` or the access check in `index.html`.
- Anything committed to the repo root may be served publicly on banquo.app.

## Known drift (log, don't fix without a ticket)

- `index.production.html` is behind `index.html`: on 2026-12-10, 53 `src/` scripts loaded in `index.html` had no tag in `index.production.html` (for example `usersService`, `runwayService`, `breakEvenService`, `theme.js`). The production build will miss those features until the two files are brought back in sync. `index.production.html` is not deployed (GitHub Pages serves `index.html`), so this drift is a Backlog Candidate, not a risk to flag on tickets, unless the hosting changes (decided 2026-12-11). The wiring rule above still applies to new files.
- Lucide loads as `lucide@latest`, which is not pinned.
