/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import { Cesium } from '../../../libs'
import { CoordTransform } from '../../transform'

/** GCJ02TilingScheme extends Cesium.WebMercatorTilingScheme with gcj02 tiling scheme behavior. */
class GCJ02TilingScheme extends Cesium.WebMercatorTilingScheme {
  /**
   * Initializes GCJ02TilingScheme with its Cesium WebMercatorProjection instance.
   * @param options Configuration options.
   */
  constructor(options: Record<string, any> = {}) {
    super(options)
    let projection = new Cesium.WebMercatorProjection()
    /**
     * Implements the project operation using the GCJ02 coordinate correction.
     * @param cartographic Cartographic coordinates.
     * @param result Optional object to reuse for the result.
     */
    this.projection.project = function (
      cartographic: C.Cartographic,
      result?: any
    ) {
      result = CoordTransform.WGS84ToGCJ02(
        Cesium.Math.toDegrees(cartographic.longitude),
        Cesium.Math.toDegrees(cartographic.latitude)
      )
      result = projection.project(
        new Cesium.Cartographic(
          Cesium.Math.toRadians(result[0]),
          Cesium.Math.toRadians(result[1])
        )
      )
      return new Cesium.Cartesian3(result.x, result.y, cartographic.height)
    }
    /**
     * Implements the unproject operation using the GCJ02 coordinate correction.
     * @param cartesian Cartesian coordinates.
     * @param result Optional object to reuse for the result.
     */
    this.projection.unproject = function (
      cartesian: C.Cartesian3,
      result?: any
    ) {
      let cartographic = projection.unproject(cartesian)
      result = CoordTransform.GCJ02ToWGS84(
        Cesium.Math.toDegrees(cartographic.longitude),
        Cesium.Math.toDegrees(cartographic.latitude)
      )
      return new Cesium.Cartographic(
        Cesium.Math.toRadians(result[0]),
        Cesium.Math.toRadians(result[1])
      )
    }
  }
}

export default GCJ02TilingScheme
