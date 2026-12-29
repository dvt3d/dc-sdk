# 从旧版本迁移

## 升级到 5.0

- 保留浏览器全局 `DC` 和 ESM 具名导出。直接使用 `new DC.Viewer('viewer-container')`。社区版无需授权。
- 5.0 自带类型声明。移除旧的 `@dvgis/dc-sdk-types` 和手动引入的旧声明，避免命名冲突。参见[快速开始](./get-start.md)。
- 本版使用 Cesium 1.148.1。更新时同时替换 JS、CSS 和整个 `resources` 目录，避免旧 Worker 和新引擎混用。浏览器完整包已包含 Cesium。
- `Position.deserialize` 同时支持带下划线的历史字段和普通字段。`once` 在调用回调之前解绑，回调内再次触发同一事件也只执行一次。
- `ModelCollectionPrimitive` 按位置异步加载 glTF 模型。挂载后等待 `readyPromise` 再按输入索引获取模型。大量模型会产生多个渲染对象，上线前请按实际数量测试帧率和显存。
- 源码开发使用 pnpm 和 Vite。运行 `pnpm build:release` 生成浏览器包、ESM、样式、静态资源和 `dist/types` 声明，并执行回归检查。

## 从 2.x 迁移

### 修改框架引入方式修改

```js
// import DC from '@dvgis/dc-sdk/dist/dc.02.基础.min'
// import DcCore from '@dvgis/dc-sdk/dist/dc.core.min'
// import DcChart from '@dvgis/dc-sdk/dist/dc.chart.min'
// import DcMapv from '@dvgis/dc-sdk/dist/dc.mapv.min'
// import DcS3M from '@dvgis/dc-sdk/dist/dc.s3m.min'
// import '@dvgis/dc-sdk/dist/dc.core.min.css'
import * as DC from '@dvgis/dc-sdk'
import '@dvgis/dc-sdk/dist/dc.min.css'
```

### 修改框架初始函数

```js
let viewer = new DC.Viewer('viewer-container')
```

## 从 3.x 和 4.x 迁移

### 修改框架初始函数

```js
// DC.ready().then(initViewer)
let viewer = new DC.Viewer('viewer-container')
```

