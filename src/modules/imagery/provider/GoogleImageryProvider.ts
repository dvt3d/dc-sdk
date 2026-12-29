/**
 * @Author : Caven Chen
 */

import { Cesium } from '../../../libs'
import ImageryType from '../ImageryType'
import GCJ02TilingScheme from '../tiling-scheme/GCJ02TilingScheme'

const TILE_URL: Record<string, string> = {
  img: 'https://gac-geo.googlecnapps.cn/maps/vt?lyrs=s&x={x}&y={y}&z={z}',
  elec: 'https://gac-geo.googlecnapps.cn/maps/vt?lyrs=m&x={x}&y={y}&z={z}',
  cva: 'https://gac-geo.googlecnapps.cn/maps/vt?lyrs=h&x={x}&y={y}&z={z}',
  ter: 'https://gac-geo.googlecnapps.cn/maps/vt?lyrs=t@131,r&x={x}&y={y}&z={z}',
  img_cva: 'https://gac-geo.googlecnapps.cn/maps/vt?lyrs=y&x={x}&y={y}&z={z}',
}

/** GoogleImageryProvider extends Cesium.UrlTemplateImageryProvider with google imagery provider behavior. */
class GoogleImageryProvider extends Cesium.UrlTemplateImageryProvider {
  /**
   * Initializes GoogleImageryProvider.
   * @param options Configuration options.
   */
  constructor(options: Record<string, any> = {}) {
    options['url'] =
      options.url ||
      [
        options.protocol || '',
        TILE_URL[options.style] || TILE_URL['elec'],
      ].join('')
    if (options.crs === 'WGS84') {
      options['tilingScheme'] = new GCJ02TilingScheme()
    }
    super(
      options as import('cesium').UrlTemplateImageryProvider.ConstructorOptions
    )
  }
}

ImageryType.GOOGLE = 'google'

export default GoogleImageryProvider
