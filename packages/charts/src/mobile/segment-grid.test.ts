import assert from "node:assert/strict";
import { test } from "node:test";
import { segmentGrid } from "./segment-grid";

test("a capacity grid preserves empty space and skips zero values", () => {
  assert.deepEqual(segmentGrid([4, 0, 2, 2], 4, 2), [0, 0, 0, 0, 2, 2, 3, 3]);
  assert.deepEqual(segmentGrid([0, 0], 4, 2), []);
});

test("rounding equal thirds fills the entire grid without an extra cell", () => {
  assert.deepEqual(segmentGrid([1, 1, 1], 5, 2), [0, 0, 0, 1, 1, 1, 1, 2, 2, 2]);
});
