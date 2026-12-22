import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { findLegacyOrigin, ORIGIN, PUBLIC_ROUTES, trailingSlashRedirectHtml } from "./src/lib/site.ts";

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

// Static output for GitHub Pages (custom domain at the root).
// `build.format: "file"` emits /about.html etc., which GitHub Pages serves
// directly at the extensionless URL (/about) with HTTP 200, matching the
// site's existing canonical URLs.
export default defineConfig({
  site: ORIGIN,
  output: "static",
  trailingSlash: "never",
  build: { format: "file" },
  integrations: [react(), trailingSlashRedirects, noLegacyOrigin],
  server: { port: 3000 },
});
