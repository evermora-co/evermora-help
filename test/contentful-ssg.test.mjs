import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const packageDocument = JSON.parse(
  fs.readFileSync(
    new URL("../package.json", import.meta.url),
    "utf8",
  ),
);
const syncSource = fs.readFileSync(
  new URL(
    "../scripts/sync-content.mjs",
    import.meta.url,
  ),
  "utf8",
);
const prerenderSource = fs.readFileSync(
  new URL(
    "../scripts/prerender.mjs",
    import.meta.url,
  ),
  "utf8",
);

test("build uses published Contentful delivery with a deterministic fallback", () => {
  assert.match(
    packageDocument.scripts.build,
    /content:sync.*vite build.*content:prerender/,
  );
  assert.match(syncSource, /cdn\.contentful\.com/);
  assert.match(syncSource, /fields\.publiclyVisible/);
  assert.match(syncSource, /CONTENTFUL_DELIVERY_TOKEN/);
  assert.match(syncSource, /CONTENTFUL_REQUIRED/);
  assert.match(
    syncSource,
    /Contentful is required for this build/,
  );
  assert.match(syncSource, /fallback-articles\.json/);
  assert.doesNotMatch(syncSource, /preview\.contentful\.com/);
});

test("static generation preserves article routes and emits discovery metadata", () => {
  assert.match(
    prerenderSource,
    /"articles",\s*article\.slug/,
  );
  assert.match(prerenderSource, /rel="canonical"/);
  assert.match(prerenderSource, /sitemap\.xml/);
  assert.match(
    prerenderSource,
    /https:\/\/help\.evermora\.co\/articles/,
  );
});

test("content synchronization rejects duplicate and noncanonical slugs", () => {
  assert.match(syncSource, /Duplicate help article slug/);
  assert.match(
    syncSource,
    /\^\[a-z0-9\]\+\(\?:-\[a-z0-9\]\+\)\*\$/,
  );
});
