import test from "node:test";
import assert from "node:assert/strict";

import { ObjectUrlRegistry } from "./objectUrls.ts";

function fixture() {
  const created: string[] = [];
  const revoked: string[] = [];
  const registry = new ObjectUrlRegistry(
    () => {
      const url = `blob:fake/${created.length + 1}`;
      created.push(url);
      return url;
    },
    (url) => revoked.push(url),
  );
  return { registry, created, revoked };
}

test("set returns the created URL and remembers it", () => {
  const { registry, created, revoked } = fixture();
  const url = registry.set(new Blob(["a"]));
  assert.equal(url, "blob:fake/1");
  assert.equal(registry.value, url);
  assert.deepEqual(created, ["blob:fake/1"]);
  assert.deepEqual(revoked, []);
});

test("replacing a photo revokes the previous handle exactly once", () => {
  const { registry, revoked } = fixture();
  registry.set(new Blob(["a"]));
  const second = registry.set(new Blob(["b"]));
  assert.deepEqual(revoked, ["blob:fake/1"]);
  assert.equal(registry.value, second);
});

test("release revokes once and is safe to call again", () => {
  const { registry, revoked } = fixture();
  registry.set(new Blob(["a"]));
  registry.release();
  registry.release();
  assert.deepEqual(revoked, ["blob:fake/1"]);
  assert.equal(registry.value, null);
});

test("release without a held URL does nothing", () => {
  const { registry, revoked } = fixture();
  registry.release();
  assert.deepEqual(revoked, []);
});

test("a blob passed to set is what gets a URL", () => {
  const seen: Blob[] = [];
  const registry = new ObjectUrlRegistry(
    (blob) => {
      seen.push(blob);
      return "blob:one";
    },
    () => {},
  );
  const blob = new Blob(["payload"]);
  registry.set(blob);
  assert.deepEqual(seen, [blob]);
});
