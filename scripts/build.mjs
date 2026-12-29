import { execFileSync } from 'node:child_process'
import {
  cp,
  mkdir,
  readdir,
  readFile,
  rm,
  symlink,
  writeFile,
} from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { build, createServer } from 'vite'

const require = createRequire(import.meta.url)
const pkg = require('../package.json')
const engine = require('cesium/package.json')
const cesiumDir = join(
  dirname(require.resolve('cesium/package.json')),
  'Build/Cesium'
)
const mode = process.argv[2] || 'all'
const watch = mode === 'dev'
const values = {
  VERSION: pkg.version,
  TIME: new Date().toISOString().slice(0, 10),
  CESIUM_VERSION: engine.version,
  AUTHOR: pkg.author,
  HOME_PAGE: pkg.homepage,
  REPOSITORY: pkg.repository,
}

/** Fill copyright placeholders without generating transient files in src. */
function stamp(source) {
  return source.replace(/{{__(\w+)__}}/g, (_, key) => values[key])
}

/** Build the SDK separately from Cesium so its distributed script stays intact. */
async function bundle(format) {
  const browser = format === 'iife'
  const header = stamp(await readFile('src/copyright/header.txt', 'utf8'))
  const engineScript = browser
    ? await readFile(join(cesiumDir, 'Cesium.js'), 'utf8')
    : ''
  return build({
    configFile: false,
    publicDir: false,
    define: { __VERSION__: JSON.stringify(pkg.version) },
    plugins: [
      {
        name: 'dc-sdk-assets',
        enforce: 'pre',
        async load(id) {
          if (id.endsWith('.glsl')) {
            return (
              'export default ' + JSON.stringify(await readFile(id, 'utf8'))
            )
          }
        },
        transform(code, id) {
          if (id === resolve('src/index.ts'))
            return "import './themes/index.scss'\n" + code
          if (id.endsWith('/copyright/cmdOut.ts')) return stamp(code)
        },
        generateBundle(_, chunks) {
          for (const chunk of Object.values(chunks)) {
            if (chunk.type === 'chunk' && chunk.isEntry) {
              chunk.code = header + '\n' + engineScript + '\n' + chunk.code
            }
          }
        },
      },
    ],
    build: {
      target: 'es2019',
      emptyOutDir: false,
      minify: !watch,
      watch: watch ? {} : null,
      lib: {
        entry: 'src/index.ts',
        name: 'DC',
        formats: [format],
        fileName: () => (browser ? 'dc.min.js' : 'index.js'),
        cssFileName: 'dc.min',
      },
      rolldownOptions: {
        external: ['cesium'],
        output: { globals: { cesium: 'Cesium' } },
      },
    },
  })
}

/** Preserve the /libs/dc-sdk/ asset paths used by standalone examples. */
async function serve() {
  const publicDir = resolve('node_modules/.cache/dc-preview')
  const libs = join(publicDir, 'libs')
  await mkdir(libs, { recursive: true })
  const mount = join(libs, 'dc-sdk')
  await rm(mount, { force: true })
  await symlink(resolve('dist'), mount, 'junction')
  const server = await createServer({
    root: 'examples',
    publicDir,
    configFile: false,
    server: {
      port: 8081,
      fs: { allow: [resolve('examples'), resolve('dist'), publicDir] },
    },
  })
  await server.listen()
  server.printUrls()
}

if (mode !== 'server') {
  await rm('dist', { force: true, recursive: true })
  for (const dir of ['Assets', 'ThirdParty', 'Workers']) {
    await cp(join(cesiumDir, dir), join('dist/resources', dir), {
      recursive: true,
    })
  }
  if (mode !== 'es') {
    const watcher = await bundle('iife')
    if (watch) {
      watcher.on('event', (event) => {
        if (event.code === 'ERROR') console.error(event.error)
      })
      await new Promise((resolve) =>
        watcher.on('event', (event) => {
          if (event.code === 'END') resolve()
        })
      )
    }
  }
  if (mode === 'all' || mode === 'es') {
    await bundle('es')
    execFileSync(process.execPath, [require.resolve('typescript/bin/tsc')], {
      stdio: 'inherit',
    })
    // TypeScript can infer private Cesium source paths that are absent from its exports map.
    for (const name of await readdir('dist/types', { recursive: true })) {
      if (!name.endsWith('.d.ts')) continue
      const path = join('dist/types', name)
      const source = await readFile(path, 'utf8')
      const portable = source.replaceAll('cesium/Source/Cesium.js', 'cesium')
      if (portable !== source) await writeFile(path, portable)
    }
    await writeFile('dist/types/index.d.ts', '\nexport as namespace DC\n', {
      flag: 'a',
    })
  }
}
if (watch || mode === 'server') await serve()
