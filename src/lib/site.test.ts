import { test } from "node:test";
import assert from "node:assert/strict";
import { findLegacyOrigin, MOVED_ROUTES, PUBLIC_ROUTES, trailingSlashRedirectHtml } from "./site.ts";

test("findLegacyOrigin flags the old github.io origin but not the repository link", () => {
  assert.deepEqual(
    findLegacyOrigin('"url":"https://redmond-tech-orchestra.github.io/" src="//Redmond-Tech-Orchestra.github.io/x.jpg"'),
    ["https://redmond-tech-orchestra.github.io", "//Redmond-Tech-Orchestra.github.io"],
  );
  assert.deepEqual(
    findLegacyOrigin(
      "https://redmondtechorchestra.org/ https://github.com/Redmond-Tech-Orchestra/redmond-tech-orchestra.github.io",
    ),
    [],
  );
});

test("trailing-slash stub canonicalizes and redirects to the no-slash URL", () => {
  const html = trailingSlashRedirectHtml("/about");
  assert.match(html, /<link rel="canonical" href="https:\/\/redmondtechorchestra\.org\/about">/);
  assert.match(html, /<meta http-equiv="refresh" content="0; url=\/about">/);
  assert.match(html, /location\.replace\("\/about" \+ location\.search \+ location\.hash\)/);
  assert.doesNotMatch(html, /\/about\/"/);
});

test("moved routes forward from a retired address to a public page", () => {
  const routes: readonly string[] = PUBLIC_ROUTES;
  for (const [from, to] of Object.entries(MOVED_ROUTES)) {
    assert.ok(!routes.includes(from), `${from} is still a public route`);
    assert.ok(routes.includes(to), `${to} is not a public route`);
  }
});
