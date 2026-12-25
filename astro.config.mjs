import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { findUnpairedPrefixes } from "./src/lib/cssPrefixes.ts";
import { findLegacyOrigin, MOVED_ROUTES, ORIGIN, PUBLIC_ROUTES, trailingSlashRedirectHtml } from "./src/lib/site.ts";

// GitHub Pages serves /about from about.html and /about/ from about/index.html
// (no redirect either way), so emit a canonical + redirect stub at
// <route>/index.html for each non-home route. Unknown paths still 404.
const trailingSlashRedirects = {
  name: "trailing-slash-redirects",
  hooks: {
    "astro:build:done": async ({ dir }) => {
      for (const route of PUBLIC_ROUTES.filter((r) => r !== "/")) {
        const folder = new URL(`.${route}/`, dir);
        await mkdir(folder, { recursive: true });
        await writeFile(new URL("index.html", folder), trailingSlashRedirectHtml(route));
      }
    },
  },
};

// Forward moved pages with the same stub, at both /old and /old/.
const movedRouteRedirects = {
  name: "moved-route-redirects",
  hooks: {
    "astro:build:done": async ({ dir }) => {
      for (const [from, to] of Object.entries(MOVED_ROUTES)) {
        const folder = new URL(`.${from}/`, dir);
        await mkdir(folder, { recursive: true });
        await writeFile(new URL("index.html", folder), trailingSlashRedirectHtml(to));
        await writeFile(new URL(`.${from}.html`, dir), trailingSlashRedirectHtml(to));
      }
    },
  },
};

// Fail the build if any emitted text file uses the old GitHub Pages origin
// instead of ORIGIN (canonical URLs, Open Graph tags, JSON-LD, sitemap).
const TEXT_OUTPUT = /\.(html|xml|txt|json|js|css|webmanifest)$/;
const noLegacyOrigin = {
  name: "no-legacy-origin",
  hooks: {
    "astro:build:done": async ({ dir }) => {
      const root = fileURLToPath(dir);
      const offenders = [];
      for (const file of await readdir(root, { recursive: true })) {
        if (!TEXT_OUTPUT.test(file)) continue;
        const hits = findLegacyOrigin(await readFile(new URL(file.replaceAll("\\", "/"), dir), "utf8"));
        if (hits.length) offenders.push(`${file} (${hits.length})`);
      }
      if (offenders.length) {
        throw new Error(`Build output uses the old origin instead of ${ORIGIN}:\n  ${offenders.join("\n  ")}`);
      }
    },
  },
};

// Browsers the CSS minifier (Lightning CSS) targets. Astro sets Vite's build
// target to "esnext", which would give it no targets, so it would neither add
// nor keep vendor prefixes. This is Vite's Baseline Widely Available set.
// Safari before 18 needs -webkit-backdrop-filter, which the minifier adds
// from the standard property. Write only standard properties in the
// stylesheets: a hand-written -webkit- copy after the standard one makes the
// minifier drop the standard form.
const CSS_TARGET = ["chrome111", "edge111", "firefox114", "safari16.4", "ios16.4"];

// Fail the build if a built CSS rule declares only one form of a property
// that needs both the standard and -webkit- forms (backdrop-filter).
const pairedCssPrefixes = {
  name: "paired-css-prefixes",
  hooks: {
    "astro:build:done": async ({ dir }) => {
      const root = fileURLToPath(dir);
      const offenders = [];
      for (const file of await readdir(root, { recursive: true })) {
        if (!file.endsWith(".css")) continue;
        const css = await readFile(new URL(file.replaceAll("\\", "/"), dir), "utf8");
        offenders.push(...findUnpairedPrefixes(css).map((problem) => `${file}: ${problem}`));
      }
      if (offenders.length) {
        throw new Error(
          `Built CSS needs both the standard and -webkit- forms of these properties:\n  ${offenders.join("\n  ")}`,
        );
      }
    },
  },
};

// Static output for GitHub Pages (custom domain at the root).
// `build.format: "file"` emits /about.html etc., which GitHub Pages serves
// directly at the extensionless URL (/about) with HTTP 200, matching the
// site's existing canonical URLs.
export default defineConfig({
  site: ORIGIN,
  output: "static",
  trailingSlash: "never",
  build: { format: "file" },
  integrations: [react(), trailingSlashRedirects, movedRouteRedirects, noLegacyOrigin, pairedCssPrefixes],
  server: { port: 3000 },
  vite: { build: { cssTarget: CSS_TARGET } },
});
