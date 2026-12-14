# Input format (local renderer / Excalidraw 0.18.1)

接受三种输入：skeleton 数组、`{ "elements": [...], "appState": {...}, "files": {...} }`，或 `type: "excalidraw"` 的原生场景。首选第二种。`--out` 后跟不含扩展名的输出路径。

```json
{
  "elements": [
    {"id":"a","type":"rectangle","x":40,"y":60,"width":160,"height":90,
     "strokeColor":"#1971c2","backgroundColor":"#e7f5ff","roundness":{"type":3},"label":{"text":"A"}},
    {"id":"b","type":"ellipse","x":340,"y":60,"width":160,"height":90,
     "strokeColor":"#6741d9","backgroundColor":"#f3f0ff","label":{"text":"B"}},
    {"type":"arrow","x":210,"y":105,"points":[[0,0],[120,0]],
     "start":{"id":"a"},"end":{"id":"b"},"endArrowhead":"arrow","strokeColor":"#1971c2"}
  ]
}
```

图注另写：A 为输入节点，B 为处理节点，实线箭头表示数据流。

## Useful fields

- `rectangle`、`ellipse`、`diamond`：`x/y/width/height`；`label: {text, fontSize?, fontFamily?}` 产生绑定到容器的原生文字。`roundness: {type: 3}` 产生圆角矩形。
- `text`：`x/y/text`，可设 `fontSize/fontFamily/textAlign`。默认 `fontFamily: 5`、`fontSize: 24`，无需自己计算宽高。
- `arrow`、`line`：`x/y` 是第一个点的绝对坐标，`points` 是相对于该点的坐标数组。箭头可设 `start: {id}`、`end: {id}` 绑定已声明的形状。`endArrowhead: "arrow"`；双向箭头增加 `startArrowhead: "arrow"`。
- 通用样式：`strokeColor/backgroundColor`（十六进制色）、`strokeStyle: "solid" | "dashed" | "dotted"`、`fillStyle: "solid" | "hachure" | "cross-hatch"`、`strokeWidth`、`roughness`、`opacity`。默认 `roughness: 1`，保留手绘风格。
- 同一组设置相同 `groupIds: ["group-name"]`，但分组不会自动布局。
- `appState.viewBackgroundColor` 默认白色。透明图可设置 `appState.exportBackground: false`。
- 图片元素需要 `fileId`，并在 `files[fileId]` 提供完整 Excalidraw BinaryFileData（内嵌 data URL）；不直接抓取外部图片 URL。
- 字体编号：`5` Excalifont（默认），`1` Virgil，`3` Cascadia，`2` Helvetica（只在用户指定或保留旧图时使用）。字体由工具本地提供，中文使用 Excalidraw 自带 Xiaolai 手写回退。

对节点、箭头提供唯一 ID。箭头绑定只能指向存在的 ID；编译器保留 skeleton 的 ID。默认合成 ID 为 `element-N`，显式 ID 避免与其碰撞。每个元素提供有限数值的 `x/y`；frame 使用原生 skeleton 的 `children`。

箭头绑定会由 Excalidraw 根据形状和路径调整端点，渲染后务必查看 PNG，不能只根据输入坐标判断视觉效果。默认不会把图注嵌进图中，图注由 agent 在交付中附上。

## Existing scenes

原生输入保留 `type: "excalidraw", version: 2, elements, appState, files`。编译时恢复场景并修复绑定，不套用新图字体和样式默认值。修改文字可能需要同步 `text/originalText`、宽高与容器尺寸；必要时只将受影响对象用 skeleton 重建，并保留其 ID/绑定。

## Local API and recovery

工具根目录：`SKILL.md` 所在目录，入口 `cli.mjs` 或 `bin/excalidraw`；运行时不需要常驻 Vite 服务。每次使用随机本地端口，结束后关闭服务和无窗口浏览器。

`examples/flow.json` 是中文短标签、绑定箭头和虚线反馈的可运行示例，`examples/flow-caption.md` 是配套图注。需要重新构建或安装时查工具的 `README.md`。以本机固定版本的类型定义为准，不直接套用最新文档新增的 API。
