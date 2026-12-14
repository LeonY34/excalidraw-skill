#!/usr/bin/env bash
set -euo pipefail

for tool in git node npm; do
  command -v "$tool" >/dev/null || { echo "Missing command: $tool" >&2; exit 1; }
done
node -e 'const [major,minor]=process.versions.node.split(".").map(Number); if(major<22 || (major===22 && minor<12)){console.error("Use Node.js 22.12 or later");process.exit(1)}'

root="${CODEX_HOME:-$HOME/.codex}/skills"
target="$root/excalidraw"
for existing in "$target" "$HOME/.agents/skills/excalidraw"; do
  if [[ -e "$existing" || -L "$existing" ]]; then
    echo "Already installed at $existing. See README for updates." >&2
    exit 1
  fi
done
mkdir -p "$root"
stage=$(mktemp -d "$root/.install-excalidraw.XXXXXXXX")
trap 'rm -rf -- "$stage"' EXIT
git clone --depth 1 https://github.com/LeonY34/excalidraw-skill.git "$stage"
(
  cd "$stage"
  npm ci
  if [[ -z "${EXCALIDRAW_BROWSER:-}" ]]; then npm run setup:browser; fi
  npm run build
  npm test
)
node -e 'require("node:fs").renameSync(process.argv[1],process.argv[2])' "$stage" "$target"
trap - EXIT
echo 'Installed. Start a new Codex session and try $excalidraw.'
