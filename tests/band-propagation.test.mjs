import assert from "node:assert/strict";
import test from "node:test";
import { propagationBands, mufExample, wavelengthRange } from "../src/band-propagation.mjs";
import { pathForView, readRoute } from "../src/navigation.mjs";

test("the propagation lesson has a direct route and nine sourced bands", () => {
  const url = new URL("https://example.test/9a-radio-skola/");
  const path = pathForView(url, "propagation");
  assert.equal(path, "/9a-radio-skola/kako-rade-radiopojasevi.html");
  assert.deepEqual(readRoute(path, ""), { view: "propagation" });
  assert.equal(propagationBands.length, 9);
  assert.ok(propagationBands.every((band) => band.startHz > 0 && band.endHz > band.startHz));
  assert.deepEqual(propagationBands.find(({ label }) => label === "20 m").classPRanges, [
    [14040000, 14150000], [14280000, 14350000],
  ]);
});

test("the infographic shows full wavelength and the model compares angles independently", () => {
  assert.equal(wavelengthRange(3500000, 3800000), "79–86 m");
  assert.equal(wavelengthRange(430000000, 440000000), "68–70 cm");
  assert.deepEqual(mufExample(14320000, 45), { limitMHz: 11.3, returns: false });
  assert.deepEqual(mufExample(14320000, 60), { limitMHz: 16, returns: true });
  assert.deepEqual(mufExample(21200000, 60), { limitMHz: 16, returns: false });
});
