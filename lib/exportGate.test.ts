import test from "node:test";
import assert from "node:assert/strict";

import { canExport } from "./exportGate.ts";

test("a decoded photo with no export running can be exported", () => {
  assert.equal(canExport({ hasPhoto: true, ready: true, busy: false }), true);
});

test("no photo selected yet: nothing to export", () => {
  assert.equal(canExport({ hasPhoto: false, ready: false, busy: false }), false);
});

test("a newly selected photo that has not decoded yet must not be exported", () => {
  // Regression: imgSrc is set immediately, imgReady only after onLoad. Exporting
  // in between drew the previous photo (or a blank canvas).
  assert.equal(canExport({ hasPhoto: true, ready: false, busy: false }), false);
});

test("an export already in flight blocks a second one", () => {
  assert.equal(canExport({ hasPhoto: true, ready: true, busy: true }), false);
});
