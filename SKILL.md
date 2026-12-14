---
name: excalidraw
description: 使用本机 Excalidraw API 创建或修改手绘风格的流程图、架构图和技术示意图，输出可编辑 .excalidraw 及 PNG/SVG。适用于用户调用 $excalidraw，或明确需要 Excalidraw 图形的任务。
---

# Excalidraw

将本文件所在目录的绝对路径记为 SKILL_DIR。编译器使用固定版本 `@excalidraw/excalidraw@0.18.1` 和独立无窗口 Chromium。首次安装请参照 [README.md](README.md)，安装后可离线渲染。

## 绘图原则

- **尽可能少写文字。** 图内只放短标签、简单文字或代号（如 A/B、GPU0、Q/K/V）。详细解释、假设、符号释义放在图外的图注，随交付附上；不要把说明段落塞进方框。
- **用原生视觉样式表达逻辑。** 用位置、分组、形状、填充色、线条颜色、实线/虚线及箭头方向表示归属、阶段、主路径和反馈。同类含义保持一致，必要时在图注解释配色。颜色与形状/线型配合，让黑白阅读也能辨认。
- **使用 Excalidraw 原生文字对象和手写字体。** 新图默认 `fontFamily: 5`（Excalifont，含中文手写回退）；可按需求使用 `1`（Virgil）或 `3`（Cascadia，适合短代码）。不要默认使用普通 Helvetica/系统字体，也不要以 HTML、截图或栅格文字替代原生文字对象。用户明确指定字体时遵从用户；修改旧图时按任务范围决定是否保留原字体。
- 优先用带 `label` 的形状，让文字随容器移动；关系箭头用 `start/end` 的元素 ID 绑定。布局留出空间，避免重叠和交叉，勿用大量文字弥补不清晰的布局。

## 工作方式

1. 将关系和视觉编码安排好，写入 JSON skeleton。读取 [references/input-format.md](references/input-format.md) 获取实际支持的字段和最小示例。无需手写完整 Excalidraw 元数据。
2. 使用绝对路径调用编译器；输出放在用户指定目录，未指定时放在当前工作目录。

   ```bash
   "$SKILL_DIR/bin/excalidraw" "$PWD/scene.json" --out "$PWD/diagram"
   ```

   默认生成 `diagram.excalidraw`、`diagram.png`、`diagram.svg`。`--scale 2` 控制 PNG 像素倍率，`--padding 24` 控制留白。`--formats excalidraw,png` 可限制格式；迭代覆盖自己本次生成的文件时加 `--force`。

3. 查看 PNG，检查图形关系、箭头、裁切、短标签、中文和文字是否溢出。按发现的问题修改输入并重编译。将长解释移到图注，而非继续缩小字号。
4. 交付预览、可编辑源文件的路径，以及必要的图注。保留 skeleton JSON 方便后续调整。

修改已有 `.excalidraw` 时保留 `type: "excalidraw"`、元素 ID、绑定和 `files`；编译器也直接接受这种原生文件。不要把原生元素当 skeleton 重建后丢掉关联或图片。

## 环境故障

先运行 `"$SKILL_DIR/bin/excalidraw" --help`。编译产物缺失时在工具目录执行 `npm run build`；浏览器和重装说明见该目录的 `README.md`。运行应保持本地，编译器会拒绝渲染阶段的外部网络请求。不要因渲染失败就打开在线版、安装另一套应用或改变用户的全局环境。
