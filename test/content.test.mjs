import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const articles = JSON.parse(
  fs.readFileSync(
    new URL(
      "../content/fallback-articles.json",
      import.meta.url,
    ),
    "utf8",
  ),
);
const source = JSON.stringify(articles);

test("knowledge base covers the initial product boundaries", () => {
  for (const category of [
    "Sign-in and passkeys",
    "Evermora Portal",
    "Admin Dashboard",
    "Program Kiosk",
    "Privacy and security",
  ]) {
    assert.match(
      source,
      new RegExp(
        category.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      ),
    );
  }
});

test("support guidance warns against ordinary-email disclosure", () => {
  assert.match(
    source,
    /Do not include health information/,
  );
  assert.match(
    source,
    /passcodes, tokens, or private keys/,
  );
  assert.match(
    source,
    /appropriate secure channel/,
  );
});

test("knowledge base contains no customer-specific records", () => {
  assert.doesNotMatch(
    source,
    /person-demo-|account-demo-|program-grandview|Maria Johnson|Sarah Nguyen/,
  );
});

test("fallback articles have stable unique slugs and ordering", () => {
  const slugs = articles.map(
    (article) => article.slug,
  );
  assert.equal(new Set(slugs).size, slugs.length);
  assert.ok(
    articles.every(
      (article) =>
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(
          article.slug,
        ) && Number.isInteger(article.sortOrder),
    ),
  );
});
