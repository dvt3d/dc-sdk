/**
 * @Author: Caven
 * @Date: 2019-12-31 17:58:01
 */

const CHARS =
  '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'.split('')

/**
 *  Some of the code borrows from leaflet
 * https://github.com/Leaflet/Leaflet/tree/master/src/core
 */
class Util {
  /**
   * Generates uuid.
   * @param prefix Prefix.
   * @returns A generated identifier string.
   */
  static uuid(prefix: string = 'D'): string {
    let uuid = []
    uuid[8] = uuid[13] = uuid[18] = uuid[23] = '-'
    uuid[14] = '4'
    let r
    for (let i = 0; i < 36; i++) {
      if (!uuid[i]) {
        r = 0 | (Math.random() * 16)
        uuid[i] = CHARS[i === 19 ? (r & 0x3) | 0x8 : r]
      }
    }
    return prefix + '-' + uuid.join('')
  }

  /**
   * Merges the properties of the `src` object (or multiple objects) into `dest` object and returns the latter.
   * @param dest Destination object.
   * @param sources Source objects in merge order.
   * @returns Dest.
   */
  static merge(dest: any, ...sources: any[]) {
    let i, j, len, src
    for (j = 0, len = sources.length; j < len; j++) {
      src = sources[j]
      for (i in src) {
        dest[i] = src[i]
      }
    }
    return dest
  }

  /**
   * Splits trimmed text on consecutive whitespace characters.
   * @param str Input string.
   * @returns Tokens separated by whitespace.
   */
  static splitWords(str: string): string[] {
    return this.trim(str).split(/\s+/)
  }

  /**
   * Configures options for Util.
   * @param obj Input object.
   * @param options Configuration options.
   * @returns Options.
   */
  static setOptions(obj: any, options: Record<string, any>) {
    if (!obj.hasOwnProperty('options')) {
      obj.options = obj.options ? Object.create(obj.options) : {}
    }
    for (let i in options) {
      obj.options[i] = options[i]
    }
    return obj.options
  }

  /**
   * Formats num for Util.
   * @param num Num.
   * @param digits Digits.
   * @returns The number rounded to the requested precision.
   */
  static formatNum(num: number, digits: number): number {
    let pow = Math.pow(10, digits === undefined ? 6 : digits)
    return Math.round(num * pow) / pow
  }

  /**
   * Removes leading and trailing whitespace from a string.
   * @param str Input string.
   * @returns The input without leading or trailing whitespace.
   */
  static trim(str: string): string {
    return str.trim ? str.trim() : str.replace(/^\s+|\s+$/g, '')
  }

  /**
   * Data URI string containing a base64-encoded empty GIF image.
   * @returns A data URL for an empty image.
   */
  static emptyImageUrl(): string {
    return (function () {
      return 'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs='
    })()
  }

  /**
   * Checks position for Util.
   * @param position Geographic position.
   * @returns Whether the condition is satisfied.
   */
  static checkPosition(position: any) {
    return (
      position &&
      position.hasOwnProperty('_lng') &&
      position.hasOwnProperty('_lat') &&
      position.hasOwnProperty('_alt')
    )
  }

  /**
   * Creates a debounced function that delays invoking `fn` until after `delay`.
   * @param fn Function to invoke.
   * @param delay Delay.
   * @returns A wrapper that postpones execution until calls stop for the configured interval.
   */
  static debounce(fn: (...args: any[]) => void, delay: number) {
    let timer: ReturnType<typeof setTimeout> | undefined
    return function () {
      timer && clearTimeout(timer)
      timer = setTimeout(fn, delay)
    }
  }

  /**
   * Creates a throttled function that only invokes `fn` at most once per.
   * @param fn Function to invoke.
   * @param delay Delay.
   * @returns A wrapper that limits invocation frequency.
   */
  static throttle(fn: (...args: any[]) => void, delay: number) {
    let valid = true
    return function () {
      if (!valid) {
        return false
      }
      valid = false
      setTimeout(() => {
        fn()
        valid = true
      }, delay)
    }
  }

  /**
   * Decodes the Base64 payload of a data URL into a Blob.
   * @param dataUrl Data url.
   * @returns The decoded binary data and its media type.
   */
  static dataURLtoBlob(dataUrl: string) {
    let arr = dataUrl.split(',')
    const mime = arr[0].match(/:(.*?);/)?.[1] || 'application/octet-stream'
    let bStr = atob(arr[1])
    let len = bStr.length
    let u8Arr = new Uint8Array(len)
    while (len--) {
      u8Arr[len] = bStr.charCodeAt(len)
    }
    return new Blob([u8Arr], { type: mime })
  }

  /**
   * Checks whether the value exposes a promise-compatible interface.
   * @param obj Input object.
   * @returns Whether the condition is satisfied.
   */
  static isPromise(obj: any): boolean {
    return Promise.resolve(obj) == obj
  }
}

export default Util
