# renovate-config

Centralized, public-safe **Mend Renovate** configuration presets for `BlueBlock` repositories across **GitHub** and **self-hosted Gitea**.

Zero private repository names, internal hostnames, or tokens live in this repo — mirror this exact repository to GitHub (`BlueBlock/renovate-config`) and your self-hosted Gitea (`infrastructure/renovate-config`). All tier presets use relative `./default.json` references so they work identically under any owner or org.

## Available Presets

| Preset | Best For | Behavior |
|---|---|---|
| `active` | Actively developed repos | Weekly Sunday grouped minor/patch PRs per stack (`.NET`, `Rust`, `Node`, `Python`, `Docker`, `GH-Actions`), SHA/digest-pinned GitHub Actions and Docker images, separate majors, strict `7 days` cooldown, immediate CVE PRs |
| `maintenance` | Stable / deployed / public OSS | Monthly (1st of month) grouped non-major rollup, SHA/digest-pinned GitHub Actions and Docker images, `patch` auto-merge when CI passes, major updates gated in Dependency Dashboard, strict `7 days` cooldown, immediate CVE PRs |
| `fork-watch` | Custom forks (`*-custom`) | Dependency Dashboard checklist only (zero surprise merge conflicts; no digest-pin churn on upstream workflows/Dockerfiles), strict `7 days` cooldown, immediate CVE PRs |
| `security-only` | Minimal-touch repos | Suppresses routine updates; opens PRs strictly for CVEs/OSV advisories |

## Usage in Any Repository

Drop a 3-line `renovate.json` into the root of a repository:

### On GitHub (with the Mend Renovate GitHub App installed)
```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": [
    "github>BlueBlock/renovate-config:active"
  ]
}
```
*(Swap `:active` for `:maintenance`, `:fork-watch`, or `:security-only`.)*

### On Self-Hosted Gitea
```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": [
    "local>infrastructure/renovate-config:maintenance"
  ]
}
```

> **Non-admin bot permissions (Gitea):**
> 1. Grant `renovate-bot` **Read** access on the mirrored `infrastructure/renovate-config` repository so Renovate can resolve shared presets.
> 2. Grant `renovate-bot` **Write** collaborator access on each target Gitea repository you want Renovate to manage (in addition to committing `renovate.json`).

## Running Self-Hosted Renovate (Gitea + GitHub)

Run Renovate from your self-hosted runner for **both** internal Gitea and GitHub using the same opt-in model (`onboarding: false`, `requireConfig: "required"`):

1. **`runner/docker-compose.yml`** (with a local `.env` containing `RENOVATE_ENDPOINT`, `RENOVATE_TOKEN`, and `GITHUB_COM_TOKEN` / `RENOVATE_GITHUB_TOKEN`), triggered via cron/systemd timer:
   - `renovate` (`runner/config.js`) -> scans internal Gitea repos where `renovate-bot` has access and `renovate.json` exists.
   - `renovate-github` (`runner/config-github.js`) -> scans `${RENOVATE_GITHUB_OWNER}/*` repos on GitHub that carry the `renovate` topic (`autodiscoverTopics: ["renovate"]`, including custom forks via `forkProcessing: "enabled"`) strictly where `renovate.json` exists - zero onboarding PR spam on PR-only forks, dormant repos, or forks inheriting an upstream `renovate.json`, and zero third-party SaaS app permissions.
2. **`runner/renovate-gitea-workflow.yml`** (optional) inside a Gitea Actions runner.

`requireConfig: "required"` is enabled in both `runner/config.js` and `runner/config-github.js` so dormant, archived, and upstream-mirror repos are automatically ignored unless you explicitly drop a `renovate.json` into them.

**Runner image update policy:** Both `runner/docker-compose.yml` (`${RENOVATE_IMAGE:-renovate/renovate:45}`) and `runner/renovate-gitea-workflow.yml` (`docker://renovate/renovate:45`) pin to the Renovate major tag rather than `:latest`. Routine `docker compose pull` runs pull minor, patch, and security releases automatically while preventing unannounced breaking major upgrades; review release notes before bumping the major tag (or override `RENOVATE_IMAGE` in `.env` to pin an exact version/digest).

## Companion Supply-Chain Controls

Renovate's `7 days` release-age cooldown (`minimumReleaseAgeBehaviour: "timestamp-required"`, `internalChecksFilter: "strict"`), OSV vulnerability alerts, and GitHub Actions/Docker digest pinning protect automated PRs, but Renovate alone does **not** guard manual installs (`bun add` / `bun update` / `npm install`) or detect upstream package ownership transfers, dropped provenance, or newly added lifecycle scripts. Pair these presets with repo-level controls where applicable:

- **Local Bun cooldown (`bunfig.toml`):** Enforce a matching minimum release age for manual installs:
  ```toml
  [install]
  # 3 days (259200s) or 7 days (604800s)
  minimumReleaseAge = 604800
  ```
  > **Zero-day security PR caveat:** Although `default.json` sets `vulnerabilityAlerts.minimumReleaseAge: null` so CVE PRs open immediately, Renovate (`45.x`) does not yet pass `--minimum-release-age=0` to Bun when regenerating `bun.lock`. For a brand-new (`< cooldown`) security fix, check out the PR branch, run `bun install --minimum-release-age 0` (or temporarily add the single patched package to `minimumReleaseAgeExcludes` in `bunfig.toml`), inspect the lockfile diff, and commit.
- **PR advisory & behavioral gates:**
  - Add `actions/dependency-review-action` on pull requests for npm, yarn, pnpm, Cargo, NuGet, and Python repositories.
  - **Bun repositories:** GitHub's native Dependency Graph and `actions/dependency-review-action` do **not** natively parse `bun.lock` (they only inspect direct dependencies in `package.json`, missing transitive updates). Run `bun audit` in CI and enable **Socket for GitHub** (which natively parses `bun.lock` and alerts on maintainer handoffs, install-script additions, and behavioral anomalies).
- **npm OIDC Trusted Publishing:** For packages published to npm from GitHub Actions, replace long-lived `NPM_TOKEN` secrets with Trusted Publishing (`--provenance` and `permissions: id-token: write`). Requires `npm >= 11.5.1` (`Node >= 22.14.0`; Node 24+ recommended).

## Finding Missing Repos

Run `repo-governor audit-renovate --show-snippets` from `C:\source\repo-governor` to list every active/maintenance repo missing a `renovate.json` along with the exact snippet for its tier.
