import { cp, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { createServiceWorker } from "./service-worker.mjs";
import { staticPages } from "./site-pages.mjs";
const output = "dist";
const questionBank = await readFile("data/questions.json");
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
const homeHtml = html
  .replace("./assets/manifest.webmanifest", "./manifest.webmanifest")
  .replace("./assets/icon.svg", "./icon.svg")
  .replace("</head>", `${bankMeta}</head>`);
await writeFile(htmlPath, homeHtml);
for (const [name, createPage] of Object.entries(staticPages)) {
  await writeFile(join(output, name), createPage(homeHtml));
}
const paths = (await files(output)).sort();
const hashes = await Promise.all(
  paths.map(async (path) =>
    createHash("sha256")
      .update(await readFile(path))
      .digest("hex"),
  ),
);
const version = createHash("sha256")
  .update(hashes.join(""))
  .digest("hex")
  .slice(0, 16);
for (const name of ["index.html", ...Object.keys(staticPages)]) {
  const path = join(output, name);
  const page = await readFile(path, "utf8");
  await writeFile(
    path,
    page.replace(
      "</head>",
      `<meta name="app-cache-version" content="${version}"></head>`,
    ),
  );
}
const assets = [
  "./",
  ...paths.map((path) => "./" + path.slice(output.length + 1)),
];
const worker = createServiceWorker(version, assets);
await writeFile(join(output, "sw.js"), worker);
console.log(`Prepared offline cache ${version} with ${assets.length} assets.`);
