import { test } from "node:test";
import assert from "node:assert/strict";
import { findUnpairedPrefixes } from "./cssPrefixes.ts";

test("findUnpairedPrefixes flags rules missing either backdrop-filter form", () => {
  const css =
    ".site-header{z-index:50;-webkit-backdrop-filter:blur(12px);top:0}" +
    "@media (max-width:760px){.site-nav{backdrop-filter:blur(12px);display:none}}";
  assert.deepEqual(findUnpairedPrefixes(css), [
    ".site-header: -webkit-backdrop-filter",
    ".site-nav: backdrop-filter",
  ]);
});

test("findUnpairedPrefixes accepts rules with both forms or neither", () => {
  const css =
    ".a{-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}" +
    "@media (max-width:760px){.b{backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}}" +
    ".c{filter:blur(2px)}";
  assert.deepEqual(findUnpairedPrefixes(css), []);
});
