import { test } from "node:test";
import assert from "node:assert/strict";
import { trailingSlashRedirectHtml } from "./site.ts";

test("trailing-slash stub canonicalizes and redirects to the no-slash URL", () => {
  const html = trailingSlashRedirectHtml("/about");
  assert.match(html, /<link rel="canonical" href="https:\/\/redmondtechorchestra\.org\/about">/);
  assert.match(html, /<meta http-equiv="refresh" content="0; url=\/about">/);
  assert.match(html, /location\.replace\("\/about" \+ location\.search \+ location\.hash\)/);
  assert.doesNotMatch(html, /\/about\/"/);
});
