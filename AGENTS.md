# DC-SDK 5.0 仓库约定

## 适用范围

- 本文件适用于本仓库的源码、示例、文档和构建脚本。修改 SDK 功能、迁移 TypeScript 或同步示例和文档时，参照 [.agents/skills/dc-sdk/SKILL.md](.agents/skills/dc-sdk/SKILL.md)。
- master 社区版无需授权，保持现有初始化方式。授权、域名和有效期校验属于 Pro。构建时让 Cesium 及其静态资源保持原样，不对 Cesium 做混淆或加密。
- 兼容浏览器全局 DC 和 ESM 具名导出。保留现有参数形式、返回值、链式调用、事件和资源路径。涉及有意的兼容性变更时，同步提供迁移说明。

## 代码规范

遵循 .editorconfig、.prettierrc、.eslintrc 和所在模块的现有风格。

- 使用 UTF-8、LF、两个空格缩进，文件末尾保留换行。清理行尾空格时保留 Markdown 的有意换行。
- JS、TS 使用单引号，语句末尾不加分号。保持相邻代码的换行、空行和尾逗号风格。
- 使用 ES Module。类名和对应文件名使用 PascalCase，变量、函数和方法使用 camelCase，模块级常量沿用 DEF_OPTS 这类大写下划线命名。保留已有缩写和公开名称。
- 私有属性、私有方法和内部钩子统一使用单个下划线前缀，如 `_delegate`、`_onAdd()`、`_mountedHook()`。公开成员不加下划线。
- JS、TS 均沿用上述命名约定。不要使用 `public`、`private`、`protected`、`readonly` 等成员修饰符、构造函数参数属性或 `#field`。静态方法使用 `static`。
- 类型声明、示例和文档中的代码也遵循这些规则。保留原有版权信息。

## 英文注释

- 新增或修改代码时，统一使用英文编写和更新注释，覆盖源码、类型声明、构建脚本、示例及文档代码块。中文文档正文和界面文案仍使用中文。
- **所有 SDK 方法必须逐个编写英文 JSDoc，作为 5.0 交付验收项。** 包括构造函数、每个 setter 和 getter、私有方法、生命周期钩子、事件处理方法、公共方法、静态方法、对象方法及函数形式的类字段。空实现、覆写和简单访问器也要写。同名访问器不能共用一条注释。公开类和独立函数也使用英文 JSDoc。
- 在声明正上方用 `/** ... */` 说明具体行为。用 `@param` 逐项解释参数，有返回值时用 `@returns` 说明结果。按实际行为注明坐标系、单位、默认值、异常和副作用。钩子说明调用时机，异步方法说明完成条件。TS 中已有的类型无需在注释中重复。
- 空注释、仅含标签、复述方法名或方法体内的行注释都不能替代方法说明。修改行为时同步更新注释。
- 开发时执行 `pnpm check:jsdoc 文件路径`，交付前执行 `pnpm check:jsdoc` 全量检查 src。逐项核实英文描述与实现一致，报告未通过项。检查脚本筛查英文摘要、参数类型、字段类型和 getter 返回类型，注释的准确性和完整性仍需人工审阅。

## 类成员顺序

按下列顺序组织类，缺少的分组直接跳过。同一功能的成员相邻排列。

1. 字段声明
2. 构造函数 `constructor`
3. 访问器。同名访问器紧邻，先 `set` 后 `get`。只有 getter 的属性保留单独的 `get`。
4. 私有方法，包括内部钩子和事件处理函数
5. 公共实例方法
6. 静态方法

SDK 源码使用 TypeScript 严格模式。字段声明放在构造函数前，字段、参数、访问器都显式标注类型。公共接口优先复用 src/types 和 Cesium 声明，链式方法返回 this，异步方法说明 Promise 的完成条件。避免使用 any，动态边界优先使用 unknown 和类型守卫。移动字段时保留初始化依赖和执行顺序。类外的类型注册和默认导出保留在类定义之后。

## 模块和验证

- 参考 src/modules/overlay/vector/Point.ts 和 src/modules/layer/Layer.ts 的组织方式。通过 src/libs 引入 Cesium，按模块现有方式注册类型，经各级 index 文件导出。
- 修改公开行为时，同步检查 examples、docs/zh 和相关 README。示例应能使用当前构建产物运行，文档代码应可直接复用。
- 使用 pnpm 和仓库锁文件。运行 `pnpm install --frozen-lockfile` 安装依赖。Vite 和 Rolldown 构建浏览器包及 ESM，tsc 生成声明，VitePress 构建文档。
- 局部检查用 `pnpm exec eslint 文件路径` 和 `pnpm check:jsdoc 文件路径`。交付前运行 `pnpm lint`、`pnpm build:release`、`pnpm docs:build`。发布检查覆盖源码类型、运行时回归、声明消费和示例检查。
- 不手改 dist、docs/.vitepress/dist 或构建缓存。使用 `pnpm dev` 监听开发，使用 `pnpm server` 预览已构建的示例。
