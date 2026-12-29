# 快速开始

## 框架安装

5.0 使用 TypeScript 开发，社区版无需授权。安装 SDK 后即可使用内置类型声明。

```shell
pnpm add @dvgis/dc-sdk
```

```js
import * as DC from '@dvgis/dc-sdk'
import '@dvgis/dc-sdk/dist/dc.min.css'
```

`CDN`

[下载链接](https://github.com/dvgis/dc-sdk/releases)

```html

<script src="https://cdn.jsdelivr.net/npm/@dvgis/dc-sdk/dist/dc.min.js"></script>
<link
  href="https://cdn.jsdelivr.net/npm/@dvgis/dc-sdk/dist/dc.min.css"
  rel="stylesheet"
  type="text/css"
/>
```

## 创建应用

> [框架安装](#框架安装) 和 [配置](#应用配置) 后，就可以开发属于自己的 **_`WebGis`_** 应用了

`构建三维容器`

```html

<div id="viewer-container" style="height: 480px"></div>
```

`构建三维场景`

```js
DC.config.baseUrl = '/libs/dc-sdk/resources/'
const viewer = new DC.Viewer('viewer-container')
```

`运行效果` [更多示例](http://dc.dvgis.cn/#/examples)

<iframe src="https://dc.dvgis.cn/#/editor?type=start&subType=create&example=create" frameborder="0" height="500px" width="100%" >
</iframe>

## 应用配置

将 `node_modules/@dvgis/dc-sdk/dist/resources` 整体复制到应用的静态目录，例如 Vite 项目的 `public/libs/dc-sdk/resources`。浏览器应能从同一目录访问 `Assets`、`Workers` 和 `ThirdParty`。在创建 Viewer 之前设置 `DC.config.baseUrl`，末尾保留斜线。子目录部署时请加上应用路径前缀。

`Webpack` [工程模板](https://github.com/cavencj/dc-vue-app)

```js
// webpack.config.js

const path = require('path')
const CopyWebpackPlugin = require('copy-webpack-plugin')
const dvgisDist = './node_modules/@dvgis'

module.exports = {
  plugins: [
    new CopyWebpackPlugin([
      {
        from: path.join(dvgisDist, 'dc-sdk/dist/resources'),
        to: 'libs/dc-sdk/resources',
      },
    ]),
  ],
}
```

`Vue2.x` [工程模板](https://github.com/dvgis/dc-vue)

```js
// vue.config.js

const path = require('path')
const CopyWebpackPlugin = require('copy-webpack-plugin')
const dvgisDist = './node_modules/@dvgis'

module.exports = {
  // 其他配置
  chainWebpack: (config) => {
    config.plugin('copy').use(CopyWebpackPlugin, [
      [
        {
          from: path.join(dvgisDist, 'dc-sdk/dist/resources'),
          to: 'libs/dc-sdk/resources',
        },
      ],
    ])
  },
}
```

`Vue3.x` [工程模板](https://github.com/dvgis/dc-vue-next)

```js
// vue.config.js

const path = require('path')
const CopyWebpackPlugin = require('copy-webpack-plugin')
const dvgisDist = './node_modules/@dvgis'

module.exports = {
  // 其他配置
  chainWebpack: (config) => {
    config.plugin('copy').use(CopyWebpackPlugin, [
      {
        patterns: [
          {
            from: path.join(dvgisDist, 'dc-sdk/dist/resources'),
            to: path.join(__dirname, 'dist', 'libs/dc-sdk/resources'),
          },
        ],
      },
    ])
  },
}
```

`Vite` [工程模板](https://github.com/dvgis/dc-vite)

```shell
pnpm add @dvgis/vite-plugin-dc
```

```js
// vite.config.js
import { defineConfig } from 'vite'
import DC from '@dvgis/vite-plugin-dc'

export default defineConfig({
  plugins: [DC()],
})
```

`CDN`

直接通过[网站](https://github.com/dvgis/dc-sdk/releases)下载当前版本的资源文件

:::danger
CDN 模式下开发时尽量不要使用 DC 为变量名或者命名空间，避免框架无法正常使用。
:::

## TypeScript 示例

以下代码使用前面的容器和资源路径，可独立替换上面的场景初始化代码。经纬度使用度，海拔使用米。组件卸载时调用 `viewer.destroy()`。

```ts
import { config, Viewer, VectorLayer, Point, Color } from '@dvgis/dc-sdk'
import type { PositionLike, ViewerOptions } from '@dvgis/dc-sdk'
import '@dvgis/dc-sdk/dist/dc.min.css'

config.baseUrl = '/libs/dc-sdk/resources/'
const options: ViewerOptions = { baseLayer: false }
const viewer = new Viewer('viewer-container', options)
const layer = new VectorLayer('places').addTo(viewer)
const position: PositionLike = { lng: 116.4, lat: 39.9 }
const marker = new Point(position)
  .setStyle({ pixelSize: 14, color: Color.ORANGE })
  .addTo(layer)
viewer.flyToPosition([116.4, 39.9, 1000000, 0, -90])
```

在仓库根目录运行 `pnpm install --frozen-lockfile` 和 `pnpm dev`，打开终端显示的地址，选择「基础开始 → TypeScript 点标记」。该示例使用全局 DC 并由 Vite 转译，源码位于 `examples/info/typescript.ts`。运行 `pnpm build:release` 可同时验证示例类型和发布包。

### 示例数据

「基础开始 → TypeScript 点标记」只需本地构建产物。在线底图、第三方地形和 3D Tiles 示例需要访问对应服务。历史 `examples/mini-scene` 页面使用外部模型或独立的 GeoJSON 数据，暂未列入导航。运行这些场景前请检查页面中的 `examples/data/` 地址，按实际部署位置配置 china、hpj、road_ljz、sz 和 sz_out 等数据文件。
