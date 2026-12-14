import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFile, mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from "node:fs/promises";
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
  await writeFile(join(cwd, "data/questions.json"), JSON.stringify(JSON.parse(bank), null, 2));
  await writeFile(index, template);
  const env = { ...process.env };
  delete env.RADIO_SCHOOL_RELEASE_TAG;
  delete env.RADIO_SCHOOL_RELEASE_NOTES_TAG;
  delete env.RADIO_SCHOOL_STAGING;
  delete env.RADIO_SCHOOL_CANDIDATE;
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
  const hashes = JSON.parse(worker.match(/^const ASSET_HASHES = (\[.*\]);$/m)[1]);
  assert.equal(hashes.length, precached.length);
  assert.equal(hashes[precached.indexOf(`./${asset}`)], hash);
  async function verifyPages(notesTag) {
    const dir = join(cwd, "dist");
    const script = await readFile(join(dir, "sw.js"), "utf8");
    const build = script.match(/^const BUILD_VERSION = "([a-f0-9]{16})";$/m)[1];
    const assets = JSON.parse(script.match(/^const ASSETS = (\[.*\]);$/m)[1]);
    const digests = JSON.parse(script.match(/^const ASSET_HASHES = (\[.*\]);$/m)[1]);
    const pages = (await readdir(dir, { recursive: true })).filter(name => name.endsWith(".html"));
    for (const path of ["./", ...pages.map(name => "./" + name.replaceAll("\\", "/"))]) {
      assert.ok(assets.includes(path), path);
    }
    for (const [i, path] of assets.entries()) {
      const file = path === "./" ? "index.html" : path;
      const bytes = await readFile(join(dir, file));
      assert.equal(digests[i], createHash("sha256").update(bytes).digest("hex"), path);
      if (!file.endsWith(".html")) continue;
      const meta = name => [...bytes.toString().matchAll(new RegExp('<meta name="' + name + '" content="([^"]*)">', "g"))]
        .map(match => match[1]);
      assert.deepEqual(meta("app-cache-version"), [build], path);
      assert.deepEqual(meta("app-release-notes"), notesTag ? [notesTag] : [], path);
    }
    return build;
  }
  await verifyPages();
  assert.equal(hashes[precached.indexOf("./icon.svg")], createHash("sha256").update("Asset fixture").digest("hex"));
  assert.ok(!precached.includes("./data/questions.json"));

  await t.test("the build is reproducible and includes worker-only changes", async () => {
    const build = join(cwd, "prepare-dist.mjs");
    const workerSource = join(cwd, "service-worker.mjs");
    await copyFile(prepare, build);
    await copyFile(new URL("../scripts/service-worker.mjs", import.meta.url), workerSource);
    await symlink(fileURLToPath(new URL("../scripts/site-pages.mjs", import.meta.url)), join(cwd, "site-pages.mjs"));
    async function rebuild() {
      await writeFile(index, template);
      await run(process.execPath, [build], { cwd, env });
      return readFile(join(cwd, "dist/sw.js"), "utf8");
    }
    assert.equal(await rebuild(), worker);
    const source = await readFile(workerSource, "utf8");
    await writeFile(workerSource, source.replace("radio-skola-update:", "radio-skola-update-next:"));
    const changed = await rebuild();
    const id = (script) => script.match(/const BUILD_VERSION = "([a-f0-9]{16})"/)[1];
    assert.notEqual(id(changed), id(worker));
    assert.equal(await rebuild(), changed);
  });

  await t.test("staging labels are explicit and cannot override stable release validation", async () => {
    const staging = async (vars = {}) => {
      await writeFile(index, template);
      await run(process.execPath, [prepare], { cwd, env: { ...env, RADIO_SCHOOL_STAGING: "1", ...vars } });
      await verifyPages();
      return readFile(index, "utf8");
    };
    assert.match(await staging(), /name="app-staging" content="true"/);
    const candidate = await staging({ RADIO_SCHOOL_CANDIDATE: "0.3.0-rc.1" });
    assert.match(candidate, /name="app-candidate-version" content="0.3.0-rc.1"/);
    assert.doesNotMatch(candidate, /app-release-version/);
    await assert.rejects(staging({ RADIO_SCHOOL_CANDIDATE: "0.3.0" }), /candidate/);
    await assert.rejects(staging({ RADIO_SCHOOL_RELEASE_TAG: "v0.3.0" }), /staging/);
    await assert.rejects(staging({ RADIO_SCHOOL_STAGING: "0", RADIO_SCHOOL_CANDIDATE: "0.3.0-rc.1" }), /staging/);
  });

  await t.test("release labels require matching stable tags and leave the question bank hash intact", async (t) => {
    const version = "0.1.0";
    const tag = `v${version}`;
    const lockfile = { version, packages: { "": { version } } };
    const lockPath = join(cwd, "package-lock.json");
    const prepareRelease = (releaseTag, notesTag = "") => run(process.execPath, [prepare], {
      cwd,
      env: { ...env, RADIO_SCHOOL_RELEASE_TAG: releaseTag, RADIO_SCHOOL_RELEASE_NOTES_TAG: notesTag },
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
    const original = await verifyPages();
    await t.test("only an explicitly confirmed matching release gets a notes link", async () => {
      await writeFile(index, template);
      await prepareRelease(tag, "v0.0.1");
      assert.equal(await verifyPages(), original);
      await writeFile(index, template);
      await prepareRelease(tag, tag);
      assert.notEqual(await verifyPages(tag), original);
    });
  });
});
