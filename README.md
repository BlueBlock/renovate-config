# renovate-config

Centralized, public-safe **Mend Renovate** configuration presets for `BlueBlock` repositories across **GitHub** and **self-hosted Gitea**.

Zero private repository names, internal hostnames, or tokens live in this repo — mirror this exact repository to GitHub (`BlueBlock/renovate-config`) and your self-hosted Gitea (`infrastructure/renovate-config`). All tier presets use relative `./default.json` references so they work identically under any owner or org.

## Available Presets

| Preset | Best For | Behavior |
|---|---|---|
| `active` | Actively developed repos | Weekly Sunday grouped minor/patch PRs per stack (`.NET`, `Rust`, `Node`, `Python`, `Docker`, `GH-Actions`), separate majors, `7 days` cooldown, immediate CVE PRs |
| `maintenance` | Stable / deployed / public OSS | Monthly (1st of month) grouped non-major rollup, `patch` auto-merge when CI passes, major updates gated in Dependency Dashboard, immediate CVE PRs |
| `fork-watch` | Custom forks (`*-custom`) | Dependency Dashboard checklist only (zero surprise merge conflicts), immediate CVE PRs |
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
   - `renovate-github` (`runner/config-github.js`) -> scans `${RENOVATE_GITHUB_OWNER}/*` repos on GitHub (including custom forks via `forkProcessing: "enabled"`) strictly where `renovate.json` exists — zero onboarding PR spam on PR-only forks or dormant repos, and zero third-party SaaS app permissions.
2. **`runner/renovate-gitea-workflow.yml`** (optional) inside a Gitea Actions runner.

`requireConfig: "required"` is enabled in both `runner/config.js` and `runner/config-github.js` so dormant, archived, and upstream-mirror repos are automatically ignored unless you explicitly drop a `renovate.json` into them.

## Finding Missing Repos

Run `repo-governor audit-renovate --show-snippets` from `C:\source\repo-governor` to list every active/maintenance repo missing a `renovate.json` along with the exact snippet for its tier.
