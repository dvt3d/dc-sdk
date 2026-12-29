/**
 * @Author: Caven
 * @Date: 2024-04-06 20:40:25
 */

import { Cesium } from '../../../libs'

/** CustomGeographicTilingScheme extends Cesium.GeographicTilingScheme with custom geographic tiling scheme behavior. */
class CustomGeographicTilingScheme extends Cesium.GeographicTilingScheme {
  /** Origin used by CustomGeographicTilingScheme. */
  _origin: number[]

  /** Zoom offset used by CustomGeographicTilingScheme. */
  _zoomOffset: number

  /** Tile size used by CustomGeographicTilingScheme. */
  _tileSize: number

  /** Resolutions used by CustomGeographicTilingScheme. */
  _resolutions: number[]

  /**
   * Initializes CustomGeographicTilingScheme.
   * @param options Configuration options.
   */
  constructor(options: Record<string, any> = {}) {
    super(options)
    this._origin = options.origin || [-180, 90]
    this._zoomOffset = options.zoomOffset || 0
    this._tileSize = options.tileSize || 256
    this._resolutions = options.resolutions || []
  }

  /**
   * Returns the zoom offset for this custom geographic tiling scheme.
   * @returns Zoom offset.
   */
  get zoomOffset(): number {
    return this._zoomOffset
  }

  /**
   * Computes the geographic bounds of a tile in radians.
   * @param x Horizontal coordinate.
   * @param y Vertical coordinate.
   * @param level Tile zoom level.
   * @param result Optional object to reuse for the result.
   * @returns Geographic tile bounds in radians.
   */
  tileXYToRectangle(
    x: number,
    y: number,
    level: number,
    result?: import('cesium').Rectangle
  ) {
    if (!this._resolutions || !this._resolutions[level + this._zoomOffset]) {
      return Cesium.Rectangle.MAX_VALUE
    }

    const tileRes = this._resolutions[level + this._zoomOffset] * this._tileSize
    const west = Cesium.Math.toRadians(this._origin[0] + x * tileRes)
    const south = Cesium.Math.toRadians(this._origin[1] - (y + 1) * tileRes)
    const east = Cesium.Math.toRadians(this._origin[0] + (x + 1) * tileRes)
    const north = Cesium.Math.toRadians(this._origin[1] - y * tileRes)
    if (!result) {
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
    if (!this._resolutions || !this._resolutions[level + this._zoomOffset]) {
      return new Cesium.Cartesian2()
    }
    const tileRes = this._resolutions[level + this._zoomOffset] * this._tileSize
    const longitude = Cesium.Math.toDegrees(position.longitude)
    const latitude = Cesium.Math.toDegrees(position.latitude)
    // Calculate the tile row and column numbers in the current coordinate system
    const xTileCoordinate = Math.floor((longitude - this._origin[0]) / tileRes)
    const yTileCoordinate = Math.floor((this._origin[1] - latitude) / tileRes)
    if (!result) {
      return new Cesium.Cartesian2(
        Math.max(0, xTileCoordinate),
        Math.max(0, yTileCoordinate)
      )
    }
    result.x = xTileCoordinate
    result.y = yTileCoordinate
    return result
  }
}

export default CustomGeographicTilingScheme
