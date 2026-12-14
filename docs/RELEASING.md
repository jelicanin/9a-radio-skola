# Releasing

Releases and GitHub Pages deployments are separate, manually approved actions.

## Prepare a release

1. Merge reviewed changes into `main`, ensure the required checks pass, and synchronize local `main` with the GitHub remote's `main`. Configure `main` to track that branch. The release script requires a clean working tree and checks the live remote tip as well as the local upstream reference.
2. Use Node.js compatible with the project's lockfile and CI, and install npm, Git, Gitleaks, and GitHub CLI. Authenticate the GitHub CLI with the intended account. Verify the repository identity and publication target before starting.
3. Run one of the following in an interactive terminal:

   ```sh
   npm run release -- patch
   npm run release -- minor
   npm run release -- major
   ```

The script installs exactly the lockfile dependencies, runs tests, builds the app, and runs Astryx doctor against the build. It checks the current package and lockfile versions and asks for `CREATE vX.Y.Z` before changing them. On confirmation, it updates both versions, creates the release commit and an annotated tag, and scans that new commit with Gitleaks.

The script then asks for `PUSH vX.Y.Z` before an atomic push of the commit and tag. The push is never forced. A separate `RELEASE vX.Y.Z` confirmation creates a GitHub Release with generated notes. Declining a confirmation stops before that action. The script never deploys Pages. These confirmations do not replace any additional project approval required for a commit, push, tag, release, or deployment.

## Publish GitHub Pages

Configure the intended repository's Pages source as **GitHub Actions**. Verify the repository, `github-pages` environment, protection rules, release tag, and commit. After separately approving deployment, start the `Publish GitHub Pages` workflow from the default branch and supply the exact stable `vX.Y.Z` tag. The workflow checks, builds, and uploads that tag before deploying it. Do not move release tags; configure and verify repository protections where available. If a second reviewer cannot be required, retain a manual review and approval record instead.

Before dispatch, open the public GitHub Release for the exact tag and check its notes. Select the release notes confirmation only if the page is public and the notes are available. Otherwise leave it unchecked. The build shows “Što je novo” only for a matching confirmed tag. Repeat this check for rollbacks.

After deployment, record the tag, commit, workflow run, URL, and time. Open the HTTPS site and check the main learning flow, mobile layout, source links, service-worker installation, offline reload, and browser console/network errors. Check the actual repository subpath and a physical device where relevant. A green workflow alone does not verify the deployed application.

GitHub Pages is an artifact-based target, so the SSH-specific host-key, remote-marker, and filesystem backup steps for other hosting environments do not apply. Keep the previous release tag and deployment evidence as the recovery reference. To roll back, separately approve and manually deploy the previous stable tag with the same workflow, then repeat the live checks. Test that recovery path before relying on it.

## Recovery

If checks or the first confirmation fail, no release commit is created. If an error occurs during the version update, inspect `git status` and the changes to both version files before deciding how to restore them. Do not blindly discard unrelated work.

If the commit or tag exists locally but was not pushed, inspect `git status`, `git log`, and `git tag` before deciding whether to retain, amend, or remove it. If an atomic push succeeds but GitHub Release creation fails or is declined, the commit and tag remain on the remote: create the matching release separately after approval. Never force-push or replace an already published tag to recover. Do not rerun the release script as though the previous release had not happened.
