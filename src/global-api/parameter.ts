/**
 * @Author : Caven Chen
 */

const params: Record<string, any> = Object.create(null)

/**
 * Stores a shared SDK setting by name.
 * @param name Lookup key.
 * @param value Value to apply.
 */
export function setParam(name: string, value: any) {
  params[name] = value
}

/**
 * Reads a shared SDK setting by name.
 * @param name Lookup key.
 * @returns The current value for the requested configuration key.
 */
export function getParam(name: string) {
  return params[name]
}
