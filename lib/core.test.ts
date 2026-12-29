import assert from "node:assert";
import { MAX, clean, parseHistory, parseSettings, randomIndex, targetRotation, validate, winnerAt } from "./core";

for (let n = 2; n <= MAX; n++) {
  let r = 0;
  for (let i = 0; i < n; i++) for (const j of [-0.4, 0, 0.4]) {
    const next = targetRotation(r, i, n, j);
    assert.equal(winnerAt(next, n), i);
    assert.ok(next - r > 360 * 5);
    r = next;
  }
}
assert.ok(validate("  ", []) && validate("A", ["a"]));
assert.equal(validate("a", ["a"], 0), null);
assert.deepEqual(clean(["x", "X", "", 3, "y"]), ["x", "y"]);
assert.deepEqual(parseHistory("junk"), []);
assert.equal(parseSettings(null).method, "wheel");
const seen = new Set(Array.from({ length: 500 }, () => randomIndex(5)));
assert.equal(seen.size, 5);
console.log("all tests passed");
