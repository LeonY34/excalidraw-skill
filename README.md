# Excalidraw Skill for Codex

用一句话生成可编辑的手绘流程图、架构图或技术示意图。此项目由社区独立维护，与 Excalidraw 官方无隶属关系。

> $excalidraw 画一个输入、计算、输出三步流程，用橙色虚线表示反馈，另附图注。

![输入、计算、输出与反馈](examples/preview.png)

[示例输入](examples/flow.json) · [图注](examples/flow-caption.md) · [输入格式](references/input-format.md)

## 安装

建议在 macOS 或 Linux 上使用 Node.js 22.12+ 和 npm。如果已有同名技能，请先备份并移走旧版。

```sh
git clone https://github.com/LeonY34/excalidraw-skill.git "$HOME/.codex/skills/excalidraw" &&
  cd "$HOME/.codex/skills/excalidraw" &&
  npm ci &&
  npm run setup:browser &&
  npm run build &&
  npm test
```

首次安装需要联网。安装后新开 Codex 会话，通过 `$excalidraw` 调用。也可在项目根目录直接运行示例。

```sh
./bin/excalidraw examples/flow.json --out out/flow
```

默认生成可编辑的 .excalidraw、两倍分辨率的 PNG 和带嵌入字体的 SVG。支持读回原生 .excalidraw 文件。使用 `--formats excalidraw,png` 选择格式，使用 `--help` 查看全部选项。只有显式指定 `--force` 才会覆盖已有输出。

渲染器在 127.0.0.1 的临时端口运行，使用独立 Chromium，拦截发往其他地址的页面请求。任务结束后关闭服务和浏览器。可设置 `EXCALIDRAW_BROWSER` 指向兼容的无窗口 Chromium 可执行文件，跳过浏览器安装步骤。

## 致谢

感谢 [Excalidraw](https://github.com/excalidraw/excalidraw) 团队和所有贡献者开源这款手绘白板及其绘图 API。借助你们的工作，生成的图可以在 Excalidraw 中继续编辑，移动节点时，绑定的箭头也会跟着移动。

## 第三方许可

本项目通过 npm 调用 [Excalidraw 0.18.1](https://github.com/excalidraw/excalidraw/tree/v0.18.1)，其 MIT 许可与版权声明见 [LICENSE.excalidraw](LICENSE.excalidraw)。该文件仅适用于上游 Excalidraw。

默认手写字体 [Excalifont](https://github.com/excalidraw/excalidraw/blob/v0.18.1/packages/excalidraw/fonts/Excalifont/index.ts) 和中文回退字体 [Xiaolai](https://github.com/excalidraw/excalidraw/blob/v0.18.1/packages/excalidraw/fonts/Xiaolai/index.ts) 使用 SIL Open Font License 1.1。源码包不附带字体文件、浏览器、依赖目录或构建产物。若另行分发这些资源，请逐项核对其许可并保留相应声明。
