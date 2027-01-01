// Self-hosted Renovate configuration for GitHub (opt-in via topic + renovate.json, zero onboarding spam).
// Supply RENOVATE_GITHUB_TOKEN (or GITHUB_COM_TOKEN) via env vars.
// Optional:
//   - RENOVATE_GITHUB_OWNER (defaults to 'BlueBlock') to restrict autodiscovery to that user/org.
//   - RENOVATE_GITHUB_TOPICS (defaults to 'renovate', comma-separated) so forks that inherit an
//     upstream renovate.json are never processed unless explicitly tagged with the topic.

const githubOwner = (process.env.RENOVATE_GITHUB_OWNER || 'BlueBlock').trim();
const token = (process.env.RENOVATE_GITHUB_TOKEN || process.env.GITHUB_COM_TOKEN || '').trim();
const topics = (process.env.RENOVATE_GITHUB_TOPICS || 'renovate')
  .split(',')
  .map((t) => t.trim())
  .filter(Boolean);

if (!token) {
  throw new Error('Set RENOVATE_GITHUB_TOKEN or GITHUB_COM_TOKEN in the environment before running GitHub Renovate.');
}

module.exports = {
  platform: 'github',
  token,
  gitAuthor: process.env.RENOVATE_GIT_AUTHOR || 'Renovate Bot <renovate@users.noreply.github.com>',
  autodiscover: true,
  autodiscoverFilter: [`${githubOwner}/*`],
  ...(topics.length > 0 ? { autodiscoverTopics: topics } : {}),
  forkProcessing: 'enabled',
  optimizeForDisabled: true,
  onboarding: false,
  requireConfig: 'required',
  onboardingConfig: {
    $schema: 'https://docs.renovatebot.com/renovate-schema.json',
    extends: [`github>${githubOwner}/renovate-config:maintenance`],
  },
};
