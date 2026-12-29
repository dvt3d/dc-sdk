import { readdirSync, readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { parse } from '@babel/parser'

const root = new URL('../../../../examples/', import.meta.url)
const source = readFileSync(new URL('list.js', root), 'utf8')
const groups = runInNewContext(
  source + '\nEXAMPLE_LIST',
  {},
  {
    filename: 'examples/list.js',
    timeout: 1000,
  }
)

// Compare directory entries exactly, including on case-insensitive filesystems.
function collectPages(dir, prefix = '') {
  const pages = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = prefix + entry.name
    if (entry.isDirectory()) {
      pages.push(...collectPages(new URL(entry.name + '/', dir), path + '/'))
    } else if (
      entry.isFile() &&
      path.endsWith('.html') &&
      path !== 'index.html'
    ) {
      pages.push(path)
    }
  }
  return pages
}

const files = new Set(collectPages(root))
// Parse inline scripts even on pages that are absent from the navigation.
for (const path of files) {
  const html = readFileSync(new URL(path, root), 'utf8')
  if (!html.includes('/libs/dc-sdk/dc.min.js')) {
    console.error('缺少本地 SDK', path)
    process.exitCode = 1
  }
  for (const [, code] of html.matchAll(
    /<script\b[^>]*>([\s\S]*?)<\/script>/gi
  )) {
    try {
      parse(code, { sourceType: 'unambiguous' })
    } catch (error) {
      console.error(path, error.message)
      process.exitCode = 1
    }
  }
}
const listed = new Set()
for (const { folder, children } of groups) {
  for (const { page } of children) {
    const path = folder + '/' + page
    if (listed.has(path)) {
      console.error('导航重复', path)
      process.exitCode = 1
    }
    if (!files.has(path)) {
      console.error('文件缺失或大小写不符', path)
      process.exitCode = 1
    }
    listed.add(path)
  }
}

const unlisted = [...files].filter((path) => !listed.has(path)).sort()
console.log(
  `导航 ${listed.size} 页，磁盘 ${files.size} 页，未收录 ${unlisted.length} 页`
)
for (const path of unlisted) console.log('未收录', path)
