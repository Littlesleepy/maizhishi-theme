# WebUI 主题组件工作台

## 打开与对照

双击仓库根目录的「打开组件工作台.cmd」，或访问已启动的 [本地工作台](http://127.0.0.1:18116/component-workbench.html)。它使用本地样例，无需启动 MaiBot。脚本优先使用 Bun，已安装依赖时也可用 Node.js 执行 Vite。若启动的是新开发服务，关闭其终端即可停止。

本版对照 MaiBot 1.4.11 与 Dashboard 1.10.11。140 个独立样例共 212 种状态，包括设置页登记的 85 个公共组件。正式页面和工作台共用组件、主题入口和样式。批量添加模型、Agent 授权、提示词目录和 500 行虚拟列表均可用本地数据操作，语音模板只展示配置，不发送试听请求。真实服务的持久化、在线数据和插件内部页面需另行验证。

首次使用请在 `frontend-source` 下安装锁定的依赖。正式 WebUI 与工作台分别构建，后者仅用于本地开发。

```powershell
bun install --frozen-lockfile
bun run workbench
# 或构建后本地预览
bun run workbench:build
bun run workbench:preview
```

静态工作台输出到 `frontend-source/dist-component-workbench`，入口是 `/component-workbench.html`。也可单独打开 [模型批量添加](http://127.0.0.1:18116/component-preview.html?item=model-batch&state=ready&style=orchis&mode=dark) 或 [Agent 权限卡](http://127.0.0.1:18116/component-preview.html?item=agent-permission&state=outside&style=orchis&mode=light)。

左侧可用代码名、中文说明或页面路径搜索。选择样例的状态、风格、明暗及真实视口宽度，然后用缩放调节画布。对照支持两个互相独立的主题窗口。地址栏可以保存当前组合，预览右上角按钮可在新窗口单独打开组件。新窗口的宽度由浏览器决定。互动状态可用「重置样例」恢复。

「页面覆盖」列出了从源码扫描出的页面、外壳和模块。组件能在工作台中打开时会链接到对应样例。「待补独立样例」和内联候选用于记录还需核对的范围，尤其是依赖实时数据或页面上下文的控件。第三方插件自带的网页由各插件维护，WebUI 提供的渲染组件按 WebUI 源码盘点。预览页里的「已检查」按 Dashboard 版本、样例、状态、主题和视口记录在工作台的浏览器存储中。重新生成清单后，变更的源码样例或样式会重新标为待检查。

## 升级与检查

更新 Dashboard 后，在 `frontend-source` 下执行以下命令。

```powershell
# 与工作台清单的基准版本对比，输出变化
node scripts/component-inventory.mjs --diff src/previews/component-workbench/inventory.generated.json
# 更新已核对的源码索引，再验证它与当前源码一致
bun run workbench:inventory
node scripts/component-inventory.mjs --check
node --test scripts/component-inventory.node-check.mjs
```

可把 `inventory.generated.json` 复制到基准目录，便于跨版本比较。新增预览时，在 `src/previews/component-workbench` 里引用生产组件并为交互提供示例数据。公共组件示例和正式设置页共用登记表。

选择麦之诗后，预览下方显示当前组件的验收进度。逐个确认适用状态在浅色、深色和手机、桌面、2K、4K 视口中的效果。全部组合被确认后，该组件计入已验收。样式与源码指纹变化后，需要重新确认受影响的预览。

发现遗漏时，可标记为「待适配」或「部分适配」，并记录缺失的状态、使用位置及截图路径。问题与验收记录都存于当前浏览器。源码与使用位置可在每项预览下展开查看。

运行工作台后，带 Playwright 的 Python 环境可从仓库根目录执行 `python tools/capture_component_workbench.py <输出目录>`。脚本对固定组件状态保存浅色、深色和移动／桌面截图，支持 `--item`、`--style` 和 `--width`。比较同名截图即可定位升级引起的视觉变化。

组合组件也需要单独检查。工作台已加入正式页面使用的「详细统计 · 概览组合」「详细统计 · 可靠性组合」「详细统计 · 分布组合」「麦麦观察 · 缓存与模型」和「设置与数据面板嵌套」。前四项提供有数据与空数据状态；它们直接引用正式组件，避免只检查空面板而漏掉图表、读数和内层材质。

「原版游戏表单与交互」使用实际公共控件，集中检查按钮常态、悬停和禁用态，以及页签、下拉框、复选框、滑块、表单验证和弹窗关闭。可单独打开 `/component-preview.html?item=native-game-form&style=orchis&mode=dark`；将 `mode` 改为 `light` 可检查浅色。按钮复用原版金边与两张状态底图，悬停节奏为 WebUI 实现，并遵循系统的减少动态效果设置。素材出处和哈希记录在 `frontend-source/public/themes/orchis/native/assets/forms/provenance.json`。

预览入口先声明 CSS 层顺序，确保公共组件的样式不会被后加载的基础重置覆盖。页面组合必须携带对应的基础样式；隔离预览中的观察页容器按内容撑高，正式页面仍由应用视口控制高度。验收时除报错和溢出外，还需检查边距、裁剪、图表标记及框体是否重复。
