// Self-hosted Renovate configuration for Gitea/Forgejo.
// Supply RENOVATE_ENDPOINT (e.g. https://gitea.example.internal/api/v1) and RENOVATE_TOKEN via env vars.
// Optional: RENOVATE_PRESET_OWNER (defaults to 'infrastructure') and GITHUB_COM_TOKEN (for release notes).

const presetOwner = (process.env.RENOVATE_PRESET_OWNER || 'infrastructure').trim();

const hostRules = [];
if (process.env.GITHUB_COM_TOKEN && process.env.GITHUB_COM_TOKEN.trim().length > 0) {
  hostRules.push({
    matchHost: 'github.com',
    token: process.env.GITHUB_COM_TOKEN.trim(),
  });
}

module.exports = {
  platform: 'gitea',
  endpoint: process.env.RENOVATE_ENDPOINT,
  gitAuthor: 'Renovate Bot <renovate@users.noreply.local>',
  autodiscover: true,
  optimizeForDisabled: true,
  onboarding: false,
  requireConfig: 'required',
  onboardingConfig: {
    $schema: 'https://docs.renovatebot.com/renovate-schema.json',
    extends: [`local>${presetOwner}/renovate-config:maintenance`],
  },
  hostRules,
};
