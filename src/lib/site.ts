export const SITE_NAME = "Redmond Tech Orchestra";
export const ORIGIN = "https://redmondtechorchestra.org";

/** Public pages, in sitemap order. Keep in sync with src/pages/. */
export const PUBLIC_ROUTES = [
  "/",
  "/concerts",
  "/about",
  "/donate",
  "/sponsors",
  "/sponsor",
  "/contact",
  "/community",
] as const;

/**
 * Stub served at the trailing-slash form of a route (e.g. /about/ -> about/index.html).
 * GitHub Pages can't send a 301, so it points search engines at the canonical
 * no-slash URL and redirects browsers there, keeping any query string and hash.
 */
export function trailingSlashRedirectHtml(route: string): string {
  const canonical = `${ORIGIN}${route}`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${SITE_NAME}</title>
<link rel="canonical" href="${canonical}">
<meta http-equiv="refresh" content="0; url=${route}">
<script>location.replace(${JSON.stringify(route)} + location.search + location.hash)</script>
</head>
<body>
<p><a href="${route}">${canonical}</a></p>
</body>
</html>
`;
}

/** Normalizes a request path ("/about.html", "/about/") to its canonical form ("/about"). */
export function normalizePath(pathname: string): string {
  const stripped = pathname.replace(/\.html$/, "").replace(/\/index$/, "/").replace(/\/+$/, "");
  return stripped === "" ? "/" : stripped;
}
