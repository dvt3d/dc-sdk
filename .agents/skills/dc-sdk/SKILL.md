---
name: dc-sdk
description: 在 DC-SDK 仓库开发或迁移 Viewer、Layer、Overlay 等模块，核对公开 API、可运行 HTML 示例和 VitePress 文档。适用于新增功能、修复行为、迁移 TypeScript 或检查示例导航。
---

先读仓库根目录 AGENTS.md，按其中的成员顺序、下划线命名和修饰符规则编写源码与示例。按改动范围选择以下检查。

按 AGENTS.md 逐个检查所有 SDK 方法的英文 JSDoc，包括私有方法、空钩子、静态方法和每个独立的 set/get。开发时对目标文件运行 `pnpm check:jsdoc 文件路径`，5.0 交付前运行 `pnpm check:jsdoc`。核对实际行为、参数、单位、返回值和副作用，缺项不得标记为通过。示例和文档代码块中的注释也用英文，中文说明正文保持中文。

## 追踪一个公开 API

从 src/index.ts、src/modules/index.ts 和子模块入口找到实现及类型注册。检索 examples 和 docs/zh 中实际用法，确认调用形式、默认值和返回值。迁移时先用最小用例记录现有行为，区分兼容性要求与已复现的缺陷。

- 图层或覆盖物改动要检查添加、移除、重新挂载和事件解绑。异步对象还要验证加载完成前移除或换层。
- 调整构建时检查 package.json 的实际入口和构建脚本。当前 pnpm build 会清空并重建 dist。分别验证 ESM 外部依赖和浏览器完整包，检查 VERSION、DC、样式及 resources 下的 Assets、Workers、ThirdParty。保持社区版无需授权。
- 新增 TS 类型时核对公开签名、可选参数和链式返回值。显式标注字段、参数和访问器类型。运行 `pnpm typecheck`。在 tests/consumer.ts 中覆盖合法与非法调用。运行 `pnpm build:release` 验证两个入口、回归测试、生成的声明和示例。

## 维护可运行示例

以 examples/info/start.html、examples/info/typescript.ts 和同类示例为起点，复用容器尺寸、样式、资源路径和初始化方式。默认使用本地构建产物，注明额外数据、服务或密钥需求。新页面加入 examples/list.js 对应分组，目录大小写必须与磁盘完全一致。

在仓库根目录运行 `pnpm check:examples`。路径缺失、重复或脚本语法错误会失败，未收录页面仅供复核。检查页面运行效果时使用 pnpm dev，或已有 dist 时使用 pnpm server，按终端实际端口打开导航和目标页面。检查控制台、资源请求和示例交互。静态检查无法证明 WebGL 渲染正常。

## 同步文档

- API 用法放在 docs/zh/api，安装、资源配置及迁移说明放在 docs/zh/guide。新增页面检查 docs/.vitepress/locales/zh.config.js 导航。
- 让代码片段与对应示例使用同一套构造方式和配置，标注可选参数、单位及返回值。涉及入口或产物名时核对 README.md、README_zh.md 和快速开始。
- 用 pnpm docs:build 检查站点构建。预览链接时考虑 docs/.vitepress/config.js 的 base。交付时区分已执行的检查、未运行的浏览器场景和外部服务限制。
