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

/** Normalizes a request path ("/about.html", "/about/") to its canonical form ("/about"). */
export function normalizePath(pathname: string): string {
  const stripped = pathname.replace(/\.html$/, "").replace(/\/index$/, "/").replace(/\/+$/, "");
  return stripped === "" ? "/" : stripped;
}
