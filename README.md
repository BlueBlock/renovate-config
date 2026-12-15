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

## Running Renovate Against Self-Hosted Gitea

Because Gitea has no hosted Mend app, run Renovate from your homelab using either:
1. **`runner/docker-compose.yml`** (with a local `.env` containing `RENOVATE_ENDPOINT` and `RENOVATE_TOKEN`), triggered via cron/systemd timer, or
2. **`runner/renovate-gitea-workflow.yml`** inside a Gitea Actions runner.

`requireConfig: "required"` is enabled in `runner/config.js` so dormant/archived Gitea repos are automatically ignored unless you explicitly drop a `renovate.json` into them.

## Finding Missing Repos

Run `repo-governor audit-renovate --show-snippets` from `C:\source\repo-governor` to list every active/maintenance repo missing a `renovate.json` along with the exact snippet for its tier.
