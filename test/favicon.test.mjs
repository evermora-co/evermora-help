import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const favicon = fs.readFileSync(
  new URL("../public/favicon.svg", import.meta.url),
  "utf8",
);

test("application uses the shared Evermora utility favicon", () => {
  assert.match(favicon, /fill="#082a26"/);
  assert.match(favicon, /fill="#fffdf8"/);
  assert.match(favicon, /M18 15h30/);
  assert.doesNotMatch(favicon, /#863bff|vite|react/i);
});
