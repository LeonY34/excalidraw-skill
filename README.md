# Excalidraw Skill for Codex

[简体中文](README.zh-CN.md) · [![Test](https://github.com/LeonY34/excalidraw-skill/actions/workflows/test.yml/badge.svg)](https://github.com/LeonY34/excalidraw-skill/actions/workflows/test.yml) · [![MIT License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Ask Codex to draw a diagram, then open the `.excalidraw` file to move shapes, edit labels, or reroute arrows. The skill also exports a 2× PNG and an SVG with embedded fonts. Rendering runs locally after setup.

> $excalidraw Draw a background job queue. Show where the worker saves results and how the API checks job status. Use orange for status updates.

![A client submits a job through an API and queue. A worker saves the result and updates job status.](examples/jobs.png)

[Edit the diagram input](examples/jobs.json) · [More examples](#examples) · [CLI](#command-line)

## Install

Use macOS or Linux with Git, Node.js 22.12+ and npm. Choose **one** method. Setup downloads npm dependencies and a dedicated headless Chromium. No npm account or API key is required.

### One command

Run this in Bash. It runs the [installer](install.sh) from this repository, builds and tests the renderer, and installs the skill under `$CODEX_HOME/skills` (default `~/.codex/skills`). It stops if it finds an existing installation.

```bash
curl -fsSL https://raw.githubusercontent.com/LeonY34/excalidraw-skill/main/install.sh | bash
```

### Ask Codex

> Install https://github.com/LeonY34/excalidraw-skill for my user account. Review and run install.sh. If the skill already exists, keep it and tell me where it is. Report whether the tests passed.

### Skills CLI

The CLI copies the skill files. Run the entire block to set up the renderer as well. Check for an existing copy before using the noninteractive installer.

```sh
npx --yes skills add LeonY34/excalidraw-skill -g -a codex -y &&
  cd "$HOME/.agents/skills/excalidraw" &&
  npm ci && npm run setup:browser && npm run build && npm test
```

### Git

Use a clone if you want to edit the skill or pull updates.

```sh
git clone https://github.com/LeonY34/excalidraw-skill.git "${CODEX_HOME:-$HOME/.codex}/skills/excalidraw" &&
  cd "${CODEX_HOME:-$HOME/.codex}/skills/excalidraw" &&
  npm ci && npm run setup:browser && npm run build && npm test
```

Start a new Codex session and try the prompt above. On Linux, if Chromium reports missing system libraries, run `npx playwright install-deps chromium` in a clone after `npm ci`. This may require administrator privileges. To use an existing compatible browser, set `EXCALIDRAW_BROWSER` to its absolute executable path and skip the browser setup step.

## Examples

### Scaled dot-product attention

![Queries and keys produce attention weights, which mix the values.](examples/attention.png)

[Input JSON](examples/attention.json) · Here d is the key dimension. A denotes the weights produced by the row-wise softmax.

### Chinese labels and feedback

![Input, computation, output and a dashed feedback arrow](examples/preview.png)

[Input JSON](examples/flow.json) · Native text stays editable. Xiaolai supplies Chinese glyphs alongside Excalifont.

## Command line

From the directory containing `SKILL.md`, render a JSON example or open an existing native scene.

```sh
./bin/excalidraw examples/attention.json --out out/attention
./bin/excalidraw out/attention.excalidraw --out out/preview --formats png --scale 1
```

Use an output path without an extension. The renderer refuses to overwrite files unless you pass `--force`. See [input fields](references/input-format.md) or run `./bin/excalidraw --help`.

The renderer starts a temporary loopback server and a separate headless browser. It blocks external page requests and closes both after each render. Use trusted input files.

## Updates and contributions

For Git and one-command installs, run `git pull --ff-only` in the skill directory. For Skills CLI installs, update through that CLI. After updating, run `npm ci && npm run setup:browser && npm run build && npm test`. Save any local changes before updating.

See [CONTRIBUTING.md](CONTRIBUTING.md) for tests, dependency maintenance and example guidelines.

## Credits and license

Thank you to the [Excalidraw team and contributors](https://github.com/excalidraw/excalidraw) for the open-source editor and drawing APIs that make native text, bound arrows and editable scenes possible. This is an independent community project.

Original code and documentation © 2026 LeonY34, released under the [MIT License](LICENSE). [Excalidraw 0.18.1](https://github.com/excalidraw/excalidraw/tree/v0.18.1) has its own [MIT notice](LICENSE.excalidraw). [Excalifont](https://github.com/excalidraw/excalidraw/blob/v0.18.1/packages/excalidraw/fonts/Excalifont/index.ts) and [Xiaolai](https://github.com/excalidraw/excalidraw/blob/v0.18.1/packages/excalidraw/fonts/Xiaolai/index.ts) use the SIL Open Font License 1.1. The repository does not bundle font files, Chromium or built dependencies.
