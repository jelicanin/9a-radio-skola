#!/usr/bin/env bash
set -euo pipefail

# This script prepares one release; it never deploys GitHub Pages.
cd "$(dirname "$0")/.."

fail() { printf '%s\n' "$*" >&2; exit 1; }
confirm() {
  local expected="$1" response
  [[ -t 0 ]] || fail "An interactive terminal is required."
  printf 'Type %s to continue: ' "$expected" >&2
  IFS= read -r response || fail "Confirmation was not received."
  [[ "$response" == "$expected" ]] || fail "Stopped without performing the next action."
}

[[ $# == 1 ]] || fail "Usage: npm run release -- patch|minor|major"
case "$1" in patch|minor|major) bump="$1" ;; *) fail "Choose patch, minor, or major." ;; esac
for command in git node npm npx gitleaks; do
  command -v "$command" >/dev/null || fail "Required command unavailable: $command"
done
[[ "$(git branch --show-current)" == main ]] || fail "Release from main."
[[ -z "$(git status --porcelain --untracked-files=normal)" ]] || fail "Working tree must be clean, including untracked files."
remote="$(git config --get branch.main.remote || true)"
merge="$(git config --get branch.main.merge || true)"
[[ -n "$remote" && "$remote" != . && "$merge" == refs/heads/main ]] || fail "main must track a remote main branch."
base_commit="$(git rev-parse HEAD)"
upstream_commit="$(git rev-parse '@{upstream}' 2>/dev/null)" || fail "Upstream is unavailable."
[[ "$base_commit" == "$upstream_commit" ]] || fail "Local main and upstream are not synchronized."
# Restrict publication to the configured GitHub upstream without printing its URL.
remote_url="$(git remote get-url "$remote")"
repository="$(node -e 'const m=process.argv[1].match(/^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+?)(?:\.git)?$/);if(!m)process.exit(1);process.stdout.write(m[1])' "$remote_url")" || fail "Upstream must be a GitHub repository URL without embedded credentials."
unset remote_url
remote_commit="$(git ls-remote --exit-code --heads "$remote" refs/heads/main | awk 'NR == 1 {print $1}')" || fail "Could not verify remote main."
[[ "$base_commit" == "$remote_commit" ]] || fail "Remote main changed; synchronize before releasing."

version="$(node -e '
  const p=require("./package.json"), l=require("./package-lock.json");
  if(p.version!==l.version || p.version!==l.packages?.[""].version || !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(p.version)) process.exit(1);
  const v=p.version.split(".").map(Number);const b=process.argv[1];
  if(b==="major"){v[0]++;v[1]=0;v[2]=0}else if(b==="minor"){v[1]++;v[2]=0}else v[2]++;
  process.stdout.write(v.join("."));
' "$bump")" || fail "Manifest and lockfile versions must match stable semantic versions."
tag="v$version"
git show-ref --verify --quiet "refs/tags/$tag" && fail "Local release tag already exists."
if git ls-remote --exit-code --tags "$remote" "refs/tags/$tag" >/dev/null 2>&1; then
  fail "Remote release tag already exists."
else
  status=$?
  [[ "$status" == 2 ]] || fail "Could not verify remote tags."
fi

printf 'Release %s for %s from %s\n' "$tag" "$repository" "$base_commit"
printf 'Installing the lockfile and running checks.\n'
npm ci
npm test
npm run build
npx astryx doctor --built dist
[[ -z "$(git status --porcelain --untracked-files=normal)" ]] || fail "Checks changed tracked or untracked files."
confirm "CREATE $tag"

npm --no-git-tag-version --ignore-scripts version "$version"
node -e 'const p=require("./package.json"),l=require("./package-lock.json");if(p.version!==process.argv[1]||l.version!==p.version||l.packages?.[""].version!==p.version)process.exit(1)' "$version" || fail "Version files are inconsistent; inspect the working tree."
git add -- package.json package-lock.json
git commit -m "chore(release): $tag"
[[ "$(git rev-parse HEAD^)" == "$base_commit" && -z "$(git status --porcelain --untracked-files=normal)" ]] || fail "Commit or working tree changed unexpectedly; inspect before proceeding."
git tag -a "$tag" -m "$tag"

# Scan only the new release commit; never scan private scratch/build directories.
gitleaks git --redact --no-banner --log-opts="$base_commit..HEAD" .
confirm "PUSH $tag"
git push --atomic "$remote" HEAD:refs/heads/main "refs/tags/$tag:refs/tags/$tag"
printf 'Commit and tag pushed. Creating a GitHub Release is a separate action.\n'
command -v gh >/dev/null || fail "Install GitHub CLI, then create the release separately for $repository $tag."
confirm "RELEASE $tag"
gh release create "$tag" --repo "$repository" --verify-tag --generate-notes
printf 'GitHub Release created for %s. Pages deployment remains a separate action.\n' "$tag"
