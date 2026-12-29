/**
 * @Author : Caven Chen
 */

import { Cesium } from '../../../libs'
import ImageryType from '../ImageryType'
import GCJ02TilingScheme from '../tiling-scheme/GCJ02TilingScheme'

const TILE_URL: Record<string, string> = {
  img: '//webst{s}.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}',
  elec: '//webrd{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}',
  cva: '//webst{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}',
}

/** AMapImageryProvider extends Cesium.UrlTemplateImageryProvider with amap imagery provider behavior. */
class AMapImageryProvider extends Cesium.UrlTemplateImageryProvider {
  /**
   * Initializes AMapImageryProvider.
   * @param options Configuration options.
   */
  constructor(options: Record<string, any> = {}) {
    options['url'] =
      options.url ||
      [
        options.protocol || '',
        TILE_URL[options.style] || TILE_URL['elec'],
      ].join('')
    options['subdomains'] = options.subdomains || ['01', '02', '03', '04']
    if (options.crs === 'WGS84') {
      options['tilingScheme'] = new GCJ02TilingScheme()
    }
    super(
      options as import('cesium').UrlTemplateImageryProvider.ConstructorOptions
    )
  }
}

ImageryType.AMAP = 'amap'

export default AMapImageryProvider
