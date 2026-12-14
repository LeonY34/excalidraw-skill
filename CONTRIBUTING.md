# Contributing

Clone the project and use the [Git setup steps](README.md#git). Make changes on a branch. Include a short explanation of the problem and how to reproduce it in your pull request.

## Before sending a change

- Run `npm run build && npm test`. The suite covers Chinese text, bound arrows, SVG fonts, native scene round trips, embedded images, transparency, overwrite protection and invalid input.
- Run `npm audit`. CI also checks for high and critical advisories on Linux and macOS. Review Dependabot updates before merging.
- Keep the lockfile in sync with package.json. The overrides for nanoid, lodash-es and KaTeX address transitive advisories. Recheck them when upgrading Excalidraw or Mermaid. Verify exports after changing dependency versions.
- For a diagram change, include a small JSON fixture. Render it with `./bin/excalidraw examples/jobs.json --out out/jobs --formats png --scale 1` and inspect text, arrows and margins. Only commit original examples you have permission to share.
- Update both READMEs for user-facing changes. Keep credentials, personal paths, browser binaries, fonts and build outputs out of commits.

Report rendering bugs with the OS, Node version, command and a minimal anonymized input. Do not post confidential scenes or credentials in issues.
