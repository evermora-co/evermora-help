import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const source = fs.readFileSync(
  new URL("../src/articles.ts", import.meta.url),
  "utf8",
);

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
