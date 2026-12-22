import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import { mkdir, writeFile } from "node:fs/promises";
import { PUBLIC_ROUTES, trailingSlashRedirectHtml } from "./src/lib/site.ts";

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

// Static output for GitHub Pages (custom domain at the root).
// `build.format: "file"` emits /about.html etc., which GitHub Pages serves
// directly at the extensionless URL (/about) with HTTP 200, matching the
// site's existing canonical URLs.
export default defineConfig({
  site: "https://redmondtechorchestra.org",
  output: "static",
  trailingSlash: "never",
  build: { format: "file" },
  integrations: [react(), trailingSlashRedirects],
  server: { port: 3000 },
});
