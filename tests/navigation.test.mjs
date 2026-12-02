import test from "node:test";
import assert from "node:assert/strict";
import {
  HOME_HREF,
  PRACTICE_PAGE_FILES,
  pathForView,
  readRoute,
  setupHref,
} from "../src/navigation.mjs";

test("the about URL opens its own page regardless of saved session", () => {
  assert.deepEqual(
    readRoute("/9a-radio-skola/o-projektu.html", "?prikaz=sesija"),
    { view: "about" },
  );
});

test("the guide has a shareable route distinct from saved learning state", () => {
  assert.deepEqual(readRoute("/9a-radio-skola/operatorska-praksa.html", "?nacin=ispit"), { view: "guide" });
  assert.equal(pathForView("https://example.test/9a-radio-skola/", "guide"), "/9a-radio-skola/operatorska-praksa.html");
  assert.equal(pathForView("https://example.test/9a-radio-skola/operatorska-praksa.html#prva-veza", "app"), "/9a-radio-skola/?prikaz=sesija");
});

test("the bare address opens Home and the session address requests resume", () => {
  assert.equal(HOME_HREF, "./");
  assert.deepEqual(readRoute("/9a-radio-skola/", ""), { view: "landing" });
  assert.deepEqual(readRoute("/9a-radio-skola/index.html", ""), { view: "landing" });
  assert.deepEqual(readRoute("/9a-radio-skola/", "?prikaz=sesija"), { view: "app" });
});

test("topic practices have direct routes under the app root", () => {
  for (const [view, file] of Object.entries(PRACTICE_PAGE_FILES)) {
    const base = "https://example.test/9a-radio-skola/";
    assert.deepEqual(readRoute(`/9a-radio-skola/${file}`, "?prikaz=sesija"), { view });
    assert.equal(pathForView(base, view), `/9a-radio-skola/${file}`);
    assert.equal(pathForView(base + file, "landing"), "/9a-radio-skola/");
    assert.equal(pathForView(base + file, "app"), "/9a-radio-skola/?prikaz=sesija");
  }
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
    "/9a-radio-skola/?nacin=ucenje",
  );
});

test("homepage setup links choose the indicated mode under a hosting subdirectory", () => {
  for (const [entry, parameter] of [
    ["study", "ucenje"], ["exam", "ispit"],
  ]) {
    const search = `?nacin=${parameter}`;
    assert.equal(setupHref(entry), `./${search}`);
    assert.deepEqual(readRoute("/9a-radio-skola/", search), { view: "config", entry });
    assert.equal(
      pathForView("https://example.test/9a-radio-skola/operatorska-praksa.html#prva-veza", "config", entry),
      `/9a-radio-skola/${search}`,
    );
  }
  assert.deepEqual(readRoute("/9a-radio-skola/", "?nacin=__proto__"), { view: "landing" });
  assert.equal(setupHref("__proto__"), "./");
});

test("the retired showcase link opens ordinary study", () => {
  assert.deepEqual(readRoute("/9a-radio-skola/", "?nacin=pokusna-vjezba"), { view: "config", entry: "study" });
});

test("previously shared home links still open Home and static routes stay explicit", () => {
  assert.deepEqual(readRoute("/9a-radio-skola/", "?prikaz=pocetna&nacin=ispit"), { view: "landing" });
  assert.deepEqual(readRoute("/9a-radio-skola/operatorska-praksa.html", "?prikaz=pocetna"), { view: "guide" });
});
