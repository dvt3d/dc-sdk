/**
 * @Author : Caven Chen
 */

import { Cesium } from '../../../libs'
import ImageryType from '../ImageryType'

const TILE_URL =
  '//tiles{s}.geovisearth.com/base/v1/{style}/{z}/{x}/{y}?format={format}&tmsIds=w&token={key}'

/** GeoVisImageryProvider extends Cesium.UrlTemplateImageryProvider with geo vis imagery provider behavior. */
class GeoVisImageryProvider extends Cesium.UrlTemplateImageryProvider {
  /**
   * Initializes GeoVisImageryProvider.
   * @param options Configuration options.
   */
  constructor(options: Record<string, any> = {}) {
    options['url'] =
      options.url ||
      [
        options.protocol || '',
        TILE_URL.replace(/\{style\}/g, options.style || 'vec')
          .replace(/\{format\}/g, options.format || 'png')
          .replace(/\{key\}/g, options.key || ''),
      ].join('')
    options['subdomains'] = options.subdomains || ['1', '2', '3']
    super(
      options as import('cesium').UrlTemplateImageryProvider.ConstructorOptions
    )
  }
}

ImageryType.GEO_VIS = 'geoVis'

export default GeoVisImageryProvider
