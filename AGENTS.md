# DC-SDK 5.0 repository guidelines

## Scope and compatibility

- These guidelines apply to source code, examples, documentation, and build scripts. Follow the [DC-SDK skill](.agents/skills/dc-sdk/SKILL.md) when changing SDK features, migrating code to TypeScript, or updating examples and documentation.
- Keep the community edition on `master` free of license checks and preserve its existing initialization flow. License validation, domain restrictions, and expiration checks belong to Pro. Ship Cesium and its static assets unchanged. Never obfuscate or encrypt Cesium.
- Support both the browser global `DC` and named ESM exports. Preserve existing argument formats, return values, method chaining, events, and resource paths. Include migration notes for intentional breaking changes.

## Coding conventions

Follow `.editorconfig`, `.prettierrc`, `.eslintrc`, and the style of the surrounding module.

- Use UTF-8, LF line endings, two-space indentation, and a final newline. Preserve intentional Markdown line breaks when trimming trailing whitespace.
- Use single quotes and omit trailing semicolons in JavaScript and TypeScript. Match the surrounding code's line wrapping, blank lines, and trailing commas.
- Use ES modules. Use PascalCase for classes and their filenames, camelCase for variables, functions, and methods, and uppercase names with underscores for module-level constants such as `DEF_OPTS`. Preserve existing abbreviations and public names.
- Prefix private fields, private methods, and internal hooks with a single underscore, as in `_delegate`, `_onAdd()`, and `_mountedHook()`. Leave public members unprefixed.
- Apply the same naming conventions in JavaScript and TypeScript. Do not use member modifiers such as `public`, `private`, `protected`, or `readonly`, constructor parameter properties, or `#field` syntax. Use `static` for static methods.
- Apply these rules to type declarations, examples, and code snippets in documentation. Preserve existing copyright notices.

## English comments and JSDoc

- Write all new and updated code comments in English. This includes source files, type declarations, build scripts, examples, and code blocks in documentation. Keep Chinese documentation prose and interface text in Chinese.
- **Individual English JSDoc comments for every SDK method are a DC-SDK 5.0 release requirement.** Cover constructors, each setter and getter, private methods, lifecycle hooks, event handlers, public methods, static methods, object methods, and function-valued class fields. Document empty implementations, overrides, and simple accessors. Give each accessor in a pair its own comment. Use English JSDoc for public classes and standalone functions as well.
- Place a `/** ... */` comment immediately above each declaration. Describe what the implementation does. Explain each parameter with `@param` and document returned values with `@returns`. Specify coordinate systems, units, defaults, exceptions, and side effects where applicable. Explain when hooks run and when asynchronous operations complete. Omit types already expressed in TypeScript.
- Empty comments, tags alone, repetitions of the method name, and inline comments inside the method body do not satisfy this requirement. Update the JSDoc whenever behavior changes.
- During development, run `pnpm check:jsdoc <file>`. Before delivery, run `pnpm check:jsdoc` across all of `src`. The script checks English summaries, parameter and field types, and getter return types. Manually review each description against the implementation for accuracy and completeness. Report any failures.

## Class member order

Use the following order. Skip empty groups and keep related members together within each group.

1. Field declarations
2. Constructor (`constructor`)
3. Accessors. Place each `set` immediately before its matching `get`. Keep a standalone `get` for properties that only have a getter.
4. Private methods, including internal hooks and event handlers
5. Public instance methods
6. Static methods

Use TypeScript strict mode for SDK source code. Declare fields before the constructor. Explicitly type fields, parameters, and accessors. Reuse declarations from `src/types` and Cesium for public APIs whenever possible. Return `this` from chainable methods and document when each asynchronous method's promise resolves. Avoid `any`. Prefer `unknown` and type guards for dynamic inputs.

Preserve initialization dependencies and execution order when moving fields. Keep type registrations and default exports outside and after the class definition.

## Modules and verification

- Follow the structure of `src/modules/overlay/vector/Point.ts` and `src/modules/layer/Layer.ts`. Import Cesium through `src/libs`, follow the module's type registration pattern, and re-export symbols through the relevant `index` files.
- When changing public behavior, review `examples`, `docs/zh`, and the relevant README files together. Ensure examples run against the current build and documentation snippets can be used directly.
- Use pnpm and the repository lockfile. Install dependencies with `pnpm install --frozen-lockfile`. Vite and Rolldown build the browser and ESM bundles, `tsc` generates declarations, and VitePress builds the documentation.
- For targeted checks, run `pnpm exec eslint <file>` and `pnpm check:jsdoc <file>`. Before delivery, run `pnpm lint`, `pnpm build:release`, and `pnpm docs:build`. Release checks cover source types, runtime regressions, consumer use of generated declarations, and examples.
- Do not edit `dist`, `docs/.vitepress/dist`, or build caches by hand. Use `pnpm dev` to watch for changes during development and `pnpm server` to preview examples against an existing build.
