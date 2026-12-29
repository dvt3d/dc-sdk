/**
 @Author: Caven Chen
 **/
import { setParam } from './global-api'

export const VERSION: string = __VERSION__

const DEF_BASE_URL = './libs/dc-sdk/resources/'

let _baseUrl = DEF_BASE_URL

setParam('baseUrl', DEF_BASE_URL)

export const config = {
  /**
   * Updates the base URL for Cesium assets and workers used by the SDK.
   * @param baseUrl Base URL for Cesium assets and workers.
   */
  set baseUrl(baseUrl: string) {
    _baseUrl = baseUrl
    setParam('baseUrl', baseUrl)
  },
  /**
   * Returns the base URL for Cesium assets and workers used by the SDK.
   * @returns Base URL for Cesium assets and workers.
   */
  get baseUrl(): string {
    return _baseUrl
  },
}

export * from './modules'

export { Math } from './modules/math'

export * from './modules/third-part'

export { registerLib, getLib } from './global-api'

export type * from './types'
