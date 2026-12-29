/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import { Cesium } from '../../../libs'
import ImageryType from '../ImageryType'

const TILE_URL: Record<string, string> = {
  img: '//p{s}.map.gtimg.com/sateTiles/{z}/{sx}/{sy}/{x}_{reverseY}.jpg?version=400',
  elec: '//rt{s}.map.gtimg.com/tile?z={z}&x={x}&y={reverseY}&styleid={style}&scene=0&version=347',
}

/** TencentImageryProvider extends Cesium.UrlTemplateImageryProvider with tencent imagery provider behavior. */
class TencentImageryProvider extends Cesium.UrlTemplateImageryProvider {
  /**
   * Initializes TencentImageryProvider.
   * @param options Configuration options.
   */
  constructor(options: Record<string, any> = {}) {
    let url =
      options.url ||
      [
        options.protocol || '',
        TILE_URL[options.style] || TILE_URL['elec'],
      ].join('')
    options['url'] = url.replace('{style}', options.style || 1)
    options['subdomains'] = options.subdomains || ['1', '2', '3']
    if (options.style === 'img') {
      options['customTags'] = {
        /**
         * Provides sx for TencentImageryProvider.
         * @param imageryProvider Imagery provider.
         * @param x Horizontal coordinate.
         * @param y Vertical coordinate.
         * @param level Tile zoom level.
         */
        sx: (
          imageryProvider: C.ImageryProvider,
          x: number,
          y: number,
          level: number
        ) => {
          return x >> 4
        },
        /**
         * Provides sy for TencentImageryProvider.
         * @param imageryProvider Imagery provider.
         * @param x Horizontal coordinate.
         * @param y Vertical coordinate.
         * @param level Tile zoom level.
         */
        sy: (
          imageryProvider: C.ImageryProvider,
          x: number,
          y: number,
          level: number
        ) => {
          return ((1 << level) - y) >> 4
        },
      }
    }
    super(
      options as import('cesium').UrlTemplateImageryProvider.ConstructorOptions
    )
  }
}

ImageryType.TENCENT = 'tencent'

export default TencentImageryProvider
