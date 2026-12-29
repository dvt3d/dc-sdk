/**
 * @Author : Caven Chen
 */

const cache: Record<string, any> = Object.create(null)

/**
 * Registers an optional library for use by SDK integrations.
 * @param name Lookup key.
 * @param lib Lib.
 */
export function registerLib(name: string, lib: unknown) {
  cache[name] = lib
}

/**
 * Looks up an optional library by its registration name.
 * @param name Lookup key.
 * @returns The registered library value, if present.
 */
export function getLib(name: string) {
  return cache[name]
}
