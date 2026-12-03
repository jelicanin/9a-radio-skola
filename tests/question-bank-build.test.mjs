import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);
const prepare = fileURLToPath(new URL("../scripts/prepare-dist.mjs", import.meta.url));

test("the built pages and offline worker agree on the content-addressed question bank", async (t) => {
  const cwd = await mkdtemp(join(tmpdir(), "radio-school-bank-"));
  t.after(() => rm(cwd, { recursive: true, force: true }));
  await Promise.all(["dist/assets", "data"].map(path => mkdir(join(cwd, path), { recursive: true })));
  for (const font of ["fustat", "manufacturing-consent", "jetbrains-mono", "unifrakturmaguntia"]) {
    const directory = join(cwd, "node_modules/@fontsource", font);
    await mkdir(directory, { recursive: true });
    await writeFile(join(directory, "LICENSE"), "Font license fixture");
  }
  await Promise.all(["manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png"].map(
    path => writeFile(join(cwd, path), "Asset fixture"),
  ));
  const bank = JSON.stringify({ questions: [{ id: "fixture" }] });
  const hash = createHash("sha256").update(bank).digest("hex");
  const asset = `assets/questions-${hash}.json`;
  const index = join(cwd, "dist/index.html");
  const template = '<html><head><title>Fixture</title></head><body><main id="root"></main></body></html>';
  await writeFile(join(cwd, "data/questions.json"), bank);
  await writeFile(index, template);
  const env = { ...process.env };
  delete env.RADIO_SCHOOL_RELEASE_TAG;
  await run(process.execPath, [prepare], { cwd, env });

  for (const page of ["index.html", "q-kodovi.html", "pojasevi-i-frekvencije.html"]) {
    const html = await readFile(join(cwd, "dist", page), "utf8");
    assert.ok(html.includes(`<meta name="app-question-bank" content="./${asset}">`), page);
    assert.doesNotMatch(html, /app-release-version/);
  }
  assert.equal(await readFile(join(cwd, "dist", asset), "utf8"), bank);
  const worker = await readFile(join(cwd, "dist/sw.js"), "utf8");
  const precached = JSON.parse(worker.match(/^const ASSETS = (\[.*\]);$/m)[1]);
  assert.ok(precached.includes(`./${asset}`));
  assert.ok(!precached.includes("./data/questions.json"));

  await t.test("release labels require matching stable tags and leave the question bank hash intact", async () => {
    const version = "0.1.0";
    const tag = `v${version}`;
    const lockfile = { version, packages: { "": { version } } };
    const lockPath = join(cwd, "package-lock.json");
    const prepareRelease = (releaseTag) => run(process.execPath, [prepare], {
      cwd,
      env: { ...env, RADIO_SCHOOL_RELEASE_TAG: releaseTag },
    });
    await writeFile(index, template);
    await writeFile(join(cwd, "package.json"), JSON.stringify({ version }));
    await writeFile(lockPath, JSON.stringify(lockfile));
    await assert.rejects(prepareRelease(`${tag}-rc.1`), { stderr: /Expected a stable/ });
    await assert.rejects(prepareRelease("v0.2.0"), { stderr: /must match/ });
    await writeFile(lockPath, JSON.stringify({ ...lockfile, packages: { "": { version: "0.0.0" } } }));
    await assert.rejects(prepareRelease(tag), { stderr: /must match/ });
    assert.equal(await readFile(index, "utf8"), template);
    await writeFile(lockPath, JSON.stringify(lockfile));
    await prepareRelease(tag);
    for (const page of ["index.html", "q-kodovi.html", "pojasevi-i-frekvencije.html"]) {
      const html = await readFile(join(cwd, "dist", page), "utf8");
      assert.ok(html.includes(`<meta name="app-release-version" content="${version}">`), page);
      assert.ok(html.includes(`<meta name="app-question-bank" content="./${asset}">`), page);
    }
    const taggedWorker = await readFile(join(cwd, "dist/sw.js"), "utf8");
    const versionLine = /^const BUILD_VERSION = "([a-f0-9]{16})";$/m;
    assert.match(worker, versionLine);
    assert.match(taggedWorker, versionLine);
    assert.notEqual(taggedWorker.match(versionLine)[1], worker.match(versionLine)[1]);
  });
});
