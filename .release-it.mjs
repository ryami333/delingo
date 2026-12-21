/**
 * `yarn release` bumps the version, tags it, pushes, and makes a GitHub
 * release. The tag starts .github/workflows/docker-publish.yaml, which
 * publishes the image.
 */
export default {
  git: {
    commitMessage: "release: v${version}",
    tagName: "v${version}",
    requireCleanWorkingDir: true,
    requireUpstream: true,
    requireBranch: "main",
  },
  github: {
    release: true,
  },
  npm: {
    publish: false,
  },
  hooks: {
    "before:init": ["yarn lint", "yarn test", "yarn build"],
  },
};
