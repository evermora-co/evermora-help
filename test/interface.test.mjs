import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const source = fs.readFileSync(
  new URL("../src/main.ts", import.meta.url),
  "utf8",
);

test("help center provides search and category filtering", () => {
  assert.match(
    source,
    /id="search"/,
  );
  assert.match(
    source,
    /selectedCategory/,
  );
  assert.match(
    source,
    /searchText\.includes\(query\)/,
  );
});

test("help articles have stable URL-addressable routes", () => {
  assert.match(
    source,
    /\/articles\//,
  );
  assert.match(
    source,
    /window\.history\.pushState/,
  );
  assert.match(
    source,
    /decodeURIComponent/,
  );
});

test("support entry points repeat the sensitive-information warning", () => {
  assert.match(
    source,
    /Do not include health or care/,
  );
  assert.match(
    source,
    /Do not send sensitive care/,
  );
  assert.match(
    source,
    /mailto:support@evermora\.co/,
  );
});

test("help center uses the text-only Evermora brand system", () => {
  assert.match(source, /class="brand-word"/);
  assert.match(source, /Evermora<sup>®<\/sup>/);
  assert.match(source, /<small>Help Center<\/small>/);
  assert.match(source, /class="hero-botanical"/);
  assert.doesNotMatch(source, /brand-mark/);
});
