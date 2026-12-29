/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import { Cesium } from '../../../libs'
import { CoordTransform } from '../../transform'
import BD09Projection from '../projection/BD09Projection'

/** BD09TilingScheme extends Cesium.WebMercatorTilingScheme with bd09 tiling scheme behavior. */
class BD09TilingScheme extends Cesium.WebMercatorTilingScheme {
  /** Resolutions used by BD09TilingScheme. */
  resolutions: number[]

  /**
   * Initializes BD09TilingScheme with its Cesium Cartesian2 instance.
   * @param options Configuration options.
   */
  constructor(options: Record<string, any> = {}) {
    super(options)
    let projection = new BD09Projection()
    /**
     * Implements the project operation using the BD09 coordinate correction.
     * @param cartographic Cartographic coordinates.
     * @param result Optional object to reuse for the result.
     */
    this.projection.project = function (
      cartographic: C.Cartographic,
      result?: any
    ) {
      result = result || {}
      result = CoordTransform.WGS84ToGCJ02(
        Cesium.Math.toDegrees(cartographic.longitude),
        Cesium.Math.toDegrees(cartographic.latitude)
      )
      result = CoordTransform.GCJ02ToBD09(result[0], result[1])
      result[0] = Math.min(result[0], 180)
      result[0] = Math.max(result[0], -180)
      result[1] = Math.min(result[1], 74.000022)
      result[1] = Math.max(result[1], -71.988531)
      result = projection.lngLatToPoint({
        lng: result[0],
        lat: result[1],
      })
      return new Cesium.Cartesian3(result.x, result.y, cartographic.height)
    }
    /**
     * Implements the unproject operation using the BD09 coordinate correction.
     * @param cartesian Cartesian coordinates.
     * @param result Optional object to reuse for the result.
     */
    this.projection.unproject = function (
      cartesian: C.Cartesian3,
      result?: any
    ) {
      result = result || {}
      result = projection.mercatorToLngLat({
        lng: cartesian.x,
        lat: cartesian.y,
      })
      result = CoordTransform.BD09ToGCJ02(result.lng, result.lat)
      result = CoordTransform.GCJ02ToWGS84(result[0], result[1])
      return new Cesium.Cartographic(
        Cesium.Math.toRadians(result[0]),
        Cesium.Math.toRadians(result[1])
      )
    }
    this.resolutions = options.resolutions || []
  }

  /**
   * Computes tile bounds in the native coordinates of the tiling scheme.
   * @param x Horizontal coordinate.
   * @param y Vertical coordinate.
   * @param level Tile zoom level.
   * @param result Optional object to reuse for the result.
   * @returns Tile bounds in the native projection.
   */
  tileXYToNativeRectangle(
    x: number,
    y: number,
    level: number,
    result?: import('cesium').Rectangle
  ) {
    const tileWidth = this.resolutions[level]
    const west = x * tileWidth
    const east = (x + 1) * tileWidth
    const north = ((y = -y) + 1) * tileWidth
    const south = y * tileWidth

    if (!Cesium.defined(result)) {
      return new Cesium.Rectangle(west, south, east, north)
    }

    result.west = west
    result.south = south
    result.east = east
    result.north = north
    return result
  }

  /**
   * Finds the tile containing the given cartographic position at the requested level.
   * @param position Geographic position.
   * @param level Tile zoom level.
   * @param result Optional object to reuse for the result.
   * @returns Tile column and row at the requested level.
   */
  positionToTileXY(
    position: import('cesium').Cartographic,
    level: number,
    result?: import('cesium').Cartesian2
  ) {
    const rectangle = this.rectangle
    if (!Cesium.Rectangle.contains(rectangle, position)) {
      return super.positionToTileXY(position, level, result)
    }
    const projection = this.projection
    const webMercatorPosition = projection.project(position)
    if (!Cesium.defined(webMercatorPosition)) {
      return super.positionToTileXY(position, level, result)
    }
    const tileWidth = this.resolutions[level]
    const xTileCoordinate = Math.floor(webMercatorPosition.x / tileWidth)
    const yTileCoordinate = -Math.floor(webMercatorPosition.y / tileWidth)
    if (!Cesium.defined(result)) {
      return new Cesium.Cartesian2(xTileCoordinate, yTileCoordinate)
    }
    result.x = xTileCoordinate
    result.y = yTileCoordinate
    return result
  }
}

export default BD09TilingScheme
