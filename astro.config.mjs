import { defineConfig } from "astro/config";
import react from "@astrojs/react";

// Static output for GitHub Pages (custom domain at the root).
// `build.format: "file"` emits /about.html etc., which GitHub Pages serves
// directly at the extensionless URL (/about) with HTTP 200, matching the
// site's existing canonical URLs.
export default defineConfig({
  site: "https://redmondtechorchestra.org",
  output: "static",
  trailingSlash: "never",
  build: { format: "file" },
  integrations: [react()],
  server: { port: 3000 },
});
