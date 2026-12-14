import { cp, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { join, relative, sep } from "node:path";
import { createServiceWorker } from "./service-worker.mjs";
import { staticPages } from "./site-pages.mjs";
const releaseTag = process.env.RADIO_SCHOOL_RELEASE_TAG;
const staging = process.env.RADIO_SCHOOL_STAGING === "1";
const candidate = process.env.RADIO_SCHOOL_CANDIDATE;
if ((staging && releaseTag !== undefined) || (!staging && candidate !== undefined)) {
  throw new Error("Keep staging metadata separate from stable releases.");
}
if (candidate !== undefined && !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)-rc\.[1-9]\d*$/.test(candidate)) {
  throw new Error("Expected a candidate version such as 0.3.0-rc.1.");
}
let releaseVersion;
if (releaseTag !== undefined) {
  if (!/^v(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$/.test(releaseTag)) {
    throw new Error("Expected a stable vMAJOR.MINOR.PATCH release tag.");
  }
  const [manifest, lockfile] = await Promise.all(
    ["package.json", "package-lock.json"].map(async (file) => JSON.parse(await readFile(file, "utf8"))),
  );
  releaseVersion = releaseTag.slice(1);
  if ([manifest.version, lockfile.version, lockfile.packages?.[""]?.version].some(value => value !== releaseVersion)) {
    throw new Error("Release tag, package version and package lock version must match.");
  }
}

const output = "dist";
const questionBank = JSON.stringify(JSON.parse(await readFile("data/questions.json", "utf8")));
const questionBankHash = createHash("sha256").update(questionBank).digest("hex");
const questionBankPath = `assets/questions-${questionBankHash}.json`;
await mkdir(join(output, "assets"), { recursive: true });
await writeFile(join(output, questionBankPath), questionBank);
await mkdir(join(output, "licenses"), { recursive: true });
for (const name of [
  "fustat",
  "manufacturing-consent",
  "jetbrains-mono",
  "unifrakturmaguntia",
]) {
  await cp(
    `node_modules/@fontsource/${name}/LICENSE`,
    join(output, "licenses", `${name}-OFL.txt`),
  );
}
for (const file of [
  "manifest.webmanifest",
  "icon.svg",
  "icon-192.png",
  "icon-512.png",
])
  await cp(file, join(output, file));
async function files(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  return (
    await Promise.all(
      entries.map((entry) =>
        entry.isDirectory()
          ? files(join(dir, entry.name))
          : [join(dir, entry.name)],
      ),
    )
  ).flat();
}
const htmlPath = join(output, "index.html");
const html = await readFile(htmlPath, "utf8");
const bankMeta = `<meta name="app-question-bank" content="./${questionBankPath}">`;
const releaseMeta = releaseVersion ? `<meta name="app-release-version" content="${releaseVersion}">` : "";
const notesMeta = releaseVersion && process.env.RADIO_SCHOOL_RELEASE_NOTES_TAG === releaseTag
  ? `<meta name="app-release-notes" content="${releaseTag}">`
  : "";
const stagingMeta = staging ? '<meta name="app-staging" content="true">' : "";
const displayedVersion = releaseVersion ?? candidate;
const candidateMeta = candidate ? `<meta name="app-candidate-version" content="${candidate}">` : "";
const homeHtml = html
  .replace("./assets/manifest.webmanifest", "./manifest.webmanifest")
  .replace("./assets/icon.svg", "./icon.svg")
  .replace("</head>", `${bankMeta}${releaseMeta}${notesMeta}${stagingMeta}${candidateMeta}</head>`);
await writeFile(htmlPath, homeHtml);
for (const [name, createPage] of Object.entries(staticPages)) {
  await writeFile(join(output, name), createPage(homeHtml));
}
const paths = (await files(output)).filter(path => path !== join(output, "sw.js")).sort();
const hashes = await Promise.all(
  paths.map(async (path) =>
    createHash("sha256")
      .update(await readFile(path))
      .digest("hex"),
  ),
);
const filesToCache = paths.map(path => "./" + relative(output, path).split(sep).join("/"));
const assets = ["./", ...filesToCache];
const assetHashes = Object.fromEntries(filesToCache.map((path, index) => [path, hashes[index]]));
// Hash a worker with a fixed placeholder. It includes the paths and unversioned asset hashes.
const version = createHash("sha256")
  .update(createServiceWorker("", assets, assetHashes, displayedVersion))
  .digest("hex")
  .slice(0, 16);
// Verify the exact bytes served after injecting the build ID.
for (const name of ["index.html", ...Object.keys(staticPages)]) {
  const path = join(output, name);
  const page = await readFile(path, "utf8");
  const finalPage = page.replace(
    "</head>",
    `<meta name="app-cache-version" content="${version}"></head>`,
  );
  await writeFile(path, finalPage);
  assetHashes["./" + name] = createHash("sha256").update(finalPage).digest("hex");
}
assetHashes["./"] = assetHashes["./index.html"];
const worker = createServiceWorker(version, assets, assetHashes, displayedVersion);
await writeFile(join(output, "sw.js"), worker);
console.log(`Prepared offline cache ${version} with ${assets.length} assets.`);
