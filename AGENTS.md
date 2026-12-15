# AGENTS.md — renovate-config

Shared Mend Renovate tier presets for BlueBlock repositories across GitHub and self-hosted Gitea.
*Global rules load from `OpenCode-KB` — this file defines project-specific law only.*

## 1. Identity, Privacy & Hard Boundaries (STRICT)

- **Git identity:** Author all commits as `BlueBlock` (`476010+BlueBlock@users.noreply.github.com`).
- **Public-safe repo:** Never commit private repo names, internal Gitea domains, LAN IPs, tokens, or OS usernames/home paths. All runner endpoints/tokens must use environment variables.
- **No per-repo overrides here:** Keep only generic lifecycle presets (`default`, `active`, `maintenance`, `fork-watch`, `security-only`).

## 2. Preset Map & Validation

| File | Tier / Purpose |
|---|---|
| `default.json` | Shared base (`7 days` release age cooldown, OSV + security alerts, .NET/Rust/Node/Python/Docker/GH-Actions grouping) |
| `active.json` | Weekly Sunday grouped updates, immediate security PRs |
| `maintenance.json` | Monthly 1st-day rollup, patch `automerge` when CI passes, approval-gated majors |
| `fork-watch.json` | Dependency Dashboard visibility only; immediate security PRs |
| `security-only.json` | Vulnerability alerts only |
| `runner/` | Self-hosted Gitea runner (`config.js`, `docker-compose.yml`, Gitea Action template) |

```powershell
# Validate JSON syntax for all presets
Get-ChildItem *.json | ForEach-Object { Get-Content $_.FullName -Raw | ConvertFrom-Json | Out-Null; "OK: $($_.Name)" }
```
