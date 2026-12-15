// Self-hosted Renovate configuration for Gitea/Forgejo.
// Supply RENOVATE_ENDPOINT (e.g. https://gitea.example.internal/api/v1) and RENOVATE_TOKEN via env vars.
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
    extends: ['local>BlueBlock/renovate-config:maintenance'],
  },
  hostRules: [
    {
      // Optional GitHub read-only token prevents rate-limiting when Renovate fetches release notes/changelogs
      matchHost: 'github.com',
      token: process.env.GITHUB_COM_TOKEN || undefined,
    },
  ],
};
