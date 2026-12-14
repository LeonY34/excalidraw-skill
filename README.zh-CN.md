# Excalidraw Skill for Codex

[English](README.md) · [![Test](https://github.com/LeonY34/excalidraw-skill/actions/workflows/test.yml/badge.svg)](https://github.com/LeonY34/excalidraw-skill/actions/workflows/test.yml) · [![MIT License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

用一句话生成可编辑的手绘流程图、架构图或技术示意图。此项目由社区独立维护，与 Excalidraw 官方无隶属关系。

> $excalidraw 画一个输入、计算、输出三步流程，用橙色虚线表示反馈，另附图注。

![输入、计算、输出与反馈](examples/preview.png)

[示例输入](examples/flow.json) · [图注](examples/flow-caption.md) · [输入格式](references/input-format.md)

## 安装

以下四种方式任选一种。推荐使用 macOS 或 Linux，提前安装 Git、Node.js 22.12+ 和 npm。首次安装需要联网下载依赖和 Chromium，之后可以离线绘图。无需注册 npm 账号。

如果已经安装过同名 Skill，请先检查 `~/.agents/skills/excalidraw` 和 `~/.codex/skills/excalidraw`，备份已有修改，避免重复安装或覆盖。

### 一键安装

在 Bash 中运行以下命令。[安装脚本](install.sh) 会下载源码、安装依赖和 Chromium、构建并测试。通过后安装到 `$CODEX_HOME/skills`，默认为 `~/.codex/skills`。检测到已有安装时会退出。

```bash
curl -fsSL https://raw.githubusercontent.com/LeonY34/excalidraw-skill/main/install.sh | bash
```

### 让 Codex 安装

把下面这段话发给 Codex 即可。

> 请从 https://github.com/LeonY34/excalidraw-skill 安装 excalidraw 到我的个人 Codex 技能目录。如果已有同名技能，先停下来告诉我。安装后在包含 SKILL.md 的目录依次执行 `npm ci`、`npm run setup:browser`、`npm run build` 和 `npm test`，并告诉我测试结果。

### 使用 Skills CLI

[Skills CLI](https://github.com/vercel-labs/skills) 会把技能文件安装到个人技能目录。请复制整段命令，后续步骤会安装渲染器依赖、下载浏览器、构建并运行测试。

```sh
npx --yes skills add LeonY34/excalidraw-skill -g -a codex -y &&
  cd "$HOME/.agents/skills/excalidraw" &&
  npm ci &&
  npm run setup:browser &&
  npm run build &&
  npm test
```

### 使用 Git 克隆

如果希望保留 Git 历史、修改源码或用 `git pull` 更新，可以直接克隆仓库。

```sh
git clone https://github.com/LeonY34/excalidraw-skill.git "${CODEX_HOME:-$HOME/.codex}/skills/excalidraw" &&
  cd "${CODEX_HOME:-$HOME/.codex}/skills/excalidraw" &&
  npm ci &&
  npm run setup:browser &&
  npm run build &&
  npm test
```

## 验证安装

测试通过后，新开一个 Codex 会话，试试页面顶部的 `$excalidraw` 示例。也可以在包含 `SKILL.md` 的目录运行以下命令，查看 `out/` 下生成的三个文件。

```sh
./bin/excalidraw examples/flow.json --out out/flow
```

默认生成可编辑的 .excalidraw、两倍分辨率的 PNG 和带嵌入字体的 SVG。支持读回原生 .excalidraw 文件。使用 `--formats excalidraw,png` 选择格式，使用 `--help` 查看全部选项。只有显式指定 `--force` 才会覆盖已有输出。

渲染器在 127.0.0.1 的临时端口运行，使用独立 Chromium，拦截发往其他地址的页面请求。任务结束后关闭服务和浏览器。可设置 `EXCALIDRAW_BROWSER` 指向兼容的无窗口 Chromium 可执行文件，跳过浏览器安装步骤。

如果 Linux 提示缺少 Chromium 系统库，可使用 Git 方式安装，在 `npm ci` 后运行 `npx playwright install-deps chromium`，可能需要管理员权限。

## 更多示例

### 后台任务队列

![后台任务队列](examples/jobs.png)

[输入文件](examples/jobs.json) · Worker 将结果写入存储，橙色箭头表示任务状态的读写。

### 缩放点积注意力

![注意力计算](examples/attention.png)

[输入文件](examples/attention.json) · d 为键向量维度，A 为逐行应用 Softmax 后得到的权重矩阵。

## 更新和贡献

一键安装或 Git 安装后，在技能目录运行 `git pull --ff-only` 更新。使用 Skills CLI 安装时，通过该工具更新。更新前请保存本地修改，更新后执行 `npm ci && npm run setup:browser && npm run build && npm test`。欢迎阅读[贡献指南](CONTRIBUTING.md)。

## 致谢

感谢 [Excalidraw](https://github.com/excalidraw/excalidraw) 团队和所有贡献者开源这款手绘白板及其绘图 API。借助你们的工作，生成的图可以在 Excalidraw 中继续编辑，移动节点时，绑定的箭头也会跟着移动。

## 许可证

本项目的原创代码、Skill 和文档采用 [MIT 许可证](LICENSE)。Copyright © 2026 LeonY34。

### 第三方许可

本项目通过 npm 调用 [Excalidraw 0.18.1](https://github.com/excalidraw/excalidraw/tree/v0.18.1)，其 MIT 许可与版权声明见 [LICENSE.excalidraw](LICENSE.excalidraw)。该文件仅适用于上游 Excalidraw。

默认手写字体 [Excalifont](https://github.com/excalidraw/excalidraw/blob/v0.18.1/packages/excalidraw/fonts/Excalifont/index.ts) 和中文回退字体 [Xiaolai](https://github.com/excalidraw/excalidraw/blob/v0.18.1/packages/excalidraw/fonts/Xiaolai/index.ts) 使用 SIL Open Font License 1.1。源码包不附带字体文件、浏览器、依赖目录或构建产物。若另行分发这些资源，请逐项核对其许可并保留相应声明。
