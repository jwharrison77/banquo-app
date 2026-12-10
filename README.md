# Banquo

Banquo is a theatre management CRM for community, school, university and professional theatres. It connects productions, Scene Builder, department tools, contacts, donors, volunteers and board reporting in one browser app, with all data stored in the browser's localStorage.

## Run it locally

You need Node.js 18 or newer. From the repo folder:

```bash
npx http-server . -p 8080
```

Then open <http://localhost:8080> in your browser. This serves `index.html`, which compiles the JSX in the browser with Babel standalone. There is no `dev` script and no install step needed for local viewing.

## Production build

```bash
npm install
npm run build
```

`npm run build` deletes `dist/`, compiles `script.js` and everything in `src/` with `@babel/cli` (skipping `src/components/_disabled/`), then copies `index.production.html` to `dist/index.html` along with `style.css` and `papaparse.min.js`. Preview the result with `npm run serve`.

## Working on Banquo

Read `CLAUDE.md` first. Product, stack, data and design rules live in `knowledge/`, starting with `knowledge/banquo/`.
