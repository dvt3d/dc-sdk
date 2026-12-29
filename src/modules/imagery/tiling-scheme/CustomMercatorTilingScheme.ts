/**
 * @Author: Caven
 * @Date: 2024-04-06 20:40:25
 */

import { Cesium } from '../../../libs'

/** CustomMercatorTilingScheme extends Cesium.WebMercatorTilingScheme with custom mercator tiling scheme behavior. */
class CustomMercatorTilingScheme extends Cesium.WebMercatorTilingScheme {
  /** Origin used by CustomMercatorTilingScheme. */
  _origin: number[]

  /** Zoom offset used by CustomMercatorTilingScheme. */
  _zoomOffset: number

  /** Tile size used by CustomMercatorTilingScheme. */
  _tileSize: number

  /** Resolutions used by CustomMercatorTilingScheme. */
  _resolutions: number[]

  /**
   * Initializes CustomMercatorTilingScheme.
   * @param options Configuration options.
   */
  constructor(options: Record<string, any> = {}) {
    super(options)
    this._origin = options.origin || [-20037508.3427892, 20037508.3427892]
    this._zoomOffset = options.zoomOffset || 0
    this._tileSize = options.tileSize || 256
    this._resolutions = options.resolutions || []
  }

  /**
   * Returns the zoom offset for this custom mercator tiling scheme.
   * @returns Zoom offset.
   */
  get zoomOffset(): number {
    return this._zoomOffset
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
    if (!this._resolutions || !this._resolutions[level + this._zoomOffset]) {
      return Cesium.Rectangle.MAX_VALUE
    }

    if (x < 0 || y < 0) {
      return Cesium.Rectangle.MAX_VALUE
    }
    const tileRes = this._resolutions[level + this._zoomOffset] * this._tileSize
    let west = this._origin[0] + x * tileRes
    let south = this._origin[1] - (y + 1) * tileRes
    let east = this._origin[0] + (x + 1) * tileRes
    let north = this._origin[1] - y * tileRes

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
    const rectangle = this.rectangle
    if (!Cesium.Rectangle.contains(rectangle, position)) {
      return super.positionToTileXY(position, level, result)
    }
    if (!this._resolutions || !this._resolutions[level + this._zoomOffset]) {
      return new Cesium.Cartesian2()
    }
    const tileRes = this._resolutions[level + this._zoomOffset] * this._tileSize
    const projection = this.projection
    const webMercatorPosition = projection.project(position)

    // Calculate the tile row and column numbers in the current coordinate system
    const xTileCoordinate = Math.floor(
      (webMercatorPosition.x - this._origin[0]) / tileRes
    )

    const yTileCoordinate = Math.floor(
      (this._origin[1] - webMercatorPosition.y) / tileRes
    )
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

export default CustomMercatorTilingScheme
