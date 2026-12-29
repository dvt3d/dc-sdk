import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from '@babel/parser'

const methodTypes = new Set([
  'ClassMethod',
  'ClassPrivateMethod',
  'ObjectMethod',
  'TSDeclareMethod',
  'TSMethodSignature',
  'FunctionDeclaration',
  'TSDeclareFunction',
])

/** Check declaration order and prevent TypeScript visibility modifiers. */
function checkMembers(body, file) {
  let previous = -1
  const pairs = new Map()
  for (const [index, member] of body.body.entries()) {
    const name = member.key?.name || member.key?.value || member.type
    const label = file + ':' + member.loc.start.line + ' ' + name
    const access = member.kind === 'set' || member.kind === 'get'
    const field =
      member.type === 'ClassProperty' &&
      !['ArrowFunctionExpression', 'FunctionExpression'].includes(
        member.value?.type
      )
    const rank = field
      ? 0
      : member.kind === 'constructor'
        ? 1
        : access
          ? 2
          : member.static
            ? 5
            : String(name).startsWith('_')
              ? 3
              : 4
    if (rank < previous) {
      console.error(label, 'Member is out of order')
      invalid++
    }
    previous = rank
    if (access) {
      const last = pairs.get(name)
      if (
        last &&
        (last.index !== index - 1 ||
          last.kind !== 'set' ||
          member.kind !== 'get')
      ) {
        console.error(label, 'Place set immediately before get')
        invalid++
      }
      pairs.set(name, { index, kind: member.kind })
    }
    if (
      member.accessibility ||
      member.readonly ||
      member.key?.type === 'PrivateName' ||
      member.params?.some((param) => param.type === 'TSParameterProperty')
    ) {
      console.error(label, 'Use underscore naming without member modifiers')
      invalid++
    }
  }
}

/** Check each declaration separately, including paired accessors. */
function visit(node, parent, file) {
  if (!node?.type) return
  if (node.type === 'ClassBody') checkMembers(node, file)
  const fn = ['ArrowFunctionExpression', 'FunctionExpression'].includes(
    node.value?.type
  )
  const variable =
    node.type === 'VariableDeclarator' &&
    ['ArrowFunctionExpression', 'FunctionExpression'].includes(node.init?.type)
  const assignment =
    node.type === 'AssignmentExpression' &&
    node.left.type === 'MemberExpression' &&
    ['ArrowFunctionExpression', 'FunctionExpression'].includes(node.right.type)
  const field = node.type === 'ClassProperty'
  if (
    methodTypes.has(node.type) ||
    fn ||
    variable ||
    assignment ||
    field ||
    node.type === 'ClassDeclaration'
  ) {
    const owner =
      assignment || variable || parent?.type?.startsWith('Export')
        ? parent
        : node
    const comment = owner.leadingComments?.at(-1)
    const summary = comment?.value.split('@')[0]
    const label =
      file +
      ':' +
      node.loc.start.line +
      ' ' +
      (node.key?.name || node.id?.name || node.type)
    const callable = assignment
      ? node.right
      : variable
        ? node.init
        : fn
          ? node.value
          : node
    if (file.endsWith('.ts')) {
      const params = callable.params || callable.parameters || []
      for (const param of params) {
        const input = param.type === 'AssignmentPattern' ? param.left : param
        if (!input.typeAnnotation) {
          console.error(label, 'Missing parameter type', input.name)
          invalid++
        }
      }
      if (
        (field && !node.typeAnnotation) ||
        (node.kind === 'get' && !node.returnType)
      ) {
        console.error(label, 'Missing property type')
        invalid++
      }
    }
    count++
    if (
      comment?.type !== 'CommentBlock' ||
      !summary?.startsWith('*') ||
      !/[A-Za-z]{2}/.test(summary) ||
      /[\u4e00-\u9fff]/.test(summary)
    ) {
      console.error(
        `${file}:${node.loc.start.line} ${node.key?.name || node.id?.name || node.type}`
      )
      missing++
    }
  }
  for (const value of Object.values(node)) {
    if (Array.isArray(value)) value.forEach((child) => visit(child, node, file))
    else if (value?.type) visit(value, node, file)
  }
}

/** Parse source files without executing SDK or browser code. */
function check(file) {
  if (statSync(file).isDirectory()) {
    for (const entry of readdirSync(file)) check(join(file, entry))
  } else if (/\.[cm]?[jt]s$/.test(file)) {
    const ast = parse(readFileSync(file, 'utf8'), {
      sourceType: 'module',
      plugins: ['typescript'],
    })
    visit(ast.program, null, file)
  }
}

let count = 0
let missing = 0
let invalid = 0
const files = process.argv.slice(2)
for (const file of files.length ? files : ['src']) check(file)
console.log(
  `Checked ${count} declarations, ${missing} missing English JSDoc summaries, ${invalid} typing or member errors.`
)
if (missing || invalid) process.exitCode = 1
