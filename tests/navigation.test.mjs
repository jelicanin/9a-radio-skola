import test from "node:test";
import assert from "node:assert/strict";
import { initialView, pathForView } from "../src/navigation.mjs";

test("the about URL opens its own page regardless of saved session", () => {
  assert.equal(
    initialView("/9a-radio-skola/o-projektu.html", "app", "question"),
    "about",
  );
});

test("a saved learning session resumes on the root URL", () => {
  assert.equal(initialView("/9a-radio-skola/", "app", "question"), "app");
  assert.equal(initialView("/9a-radio-skola/", "about", "home"), "landing");
});

test("navigation keeps the hosting subdirectory", () => {
  assert.equal(
    pathForView("https://example.test/9a-radio-skola/", "about"),
    "/9a-radio-skola/o-projektu.html",
  );
  assert.equal(
    pathForView(
      "https://example.test/9a-radio-skola/o-projektu.html",
      "config",
    ),
    "/9a-radio-skola/",
  );
});
