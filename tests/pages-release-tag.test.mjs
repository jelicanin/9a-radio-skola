import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("Pages checks the selected checkout against the dispatch commit before building", async () => {
  const workflow = await readFile(new URL("../.github/workflows/pages.yml", import.meta.url), "utf8");
  assert.match(workflow, /ref: refs\/tags\/.*\n\s+fetch-depth: 0/);
  const verification = /^      - name: Verify release ancestry\n        shell: bash\n        run: \|\n((?: {10}.+\n)+)/m.exec(workflow)?.[1];
  assert.ok(verification, "Ancestry check is missing");
  assert.ok(workflow.indexOf(verification) < workflow.indexOf("- run: npm ci"));

  const dispatchCommit = "a".repeat(40);
  const shim = `
    git() {
      [[ "$#" == 4 && "$1" == merge-base && "$2" == --is-ancestor &&
         "$3" == HEAD && "$4" == "$GITHUB_SHA" ]] || return 2
      [[ "$RELEASE_IS_REACHABLE" == 1 ]]
    }
  `;
  for (const [reachable, expected] of [["1", 0], ["0", 1]]) {
    const result = spawnSync("bash", ["-e", "-c", shim + verification], {
      encoding: "utf8",
      env: { ...process.env, GITHUB_SHA: dispatchCommit, RELEASE_IS_REACHABLE: reachable },
    });
    assert.equal(result.status, expected, result.stderr);
    if (expected) assert.match(result.stderr, /not reachable/);
  }
});

test("Pages offers release notes only after opt-in for the selected tag", async () => {
  const workflow = await readFile(new URL("../.github/workflows/pages.yml", import.meta.url), "utf8");
  assert.match(workflow, /release_notes_confirmed:\n +description: .+\n +type: boolean\n +default: false/);
  assert.ok(workflow.includes("RADIO_SCHOOL_RELEASE_NOTES_TAG: ${{ inputs.release_notes_confirmed && inputs.release_tag || '' }}"));
});
