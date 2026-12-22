import assert from "node:assert/strict";
import { test } from "node:test";
import { BAR_LB, describeSide, platesPerSide } from "../lib/plates.ts";

test("every total from an empty bar to 700 lb loads exactly", () => {
  for (let total = BAR_LB; total <= 700; total += 5) {
    const side = platesPerSide(total).reduce<number>((sum, lb) => sum + lb, 0);
    assert.equal(BAR_LB + side * 2, total);
  }
});

test("describes competition lifts", () => {
  assert.equal(describeSide(platesPerSide(445)), "3 × 55, 1 × 35");
  assert.equal(describeSide(platesPerSide(300)), "2 × 55, 1 × 10, 1 × 5, 1 × 2.5");
  assert.equal(describeSide(platesPerSide(500)), "4 × 55, 1 × 5, 1 × 2.5");
  assert.equal(describeSide(platesPerSide(45)), "");
});
