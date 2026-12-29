/**
 * @Author : Caven Chen
 */

import type { PositionLike, PositionsLike } from '../../types'
import Position from '../position/Position'
import { Cesium } from '../../libs'
import { Transform } from '../transform'

/** Normalizes geographic inputs for renderers and spatial calculations. */
class Parse {
  /**
   * Normalizes a supported coordinate representation to a geographic position.
   * @param position Geographic position.
   * @returns A normalized geographic position in WGS84.
   */
  static parsePosition(position: PositionLike): Position {
    let result = new Position()
    if (!position) {
      return result
    }
    if (typeof position === 'string') {
      result = Position.fromString(position)
    } else if (Array.isArray(position)) {
      result = Position.fromArray(position)
    } else if (
      !(position instanceof Position) &&
      'lng' in position &&
      'lat' in position
    ) {
      result = Position.fromObject(position)
    } else if (position instanceof Position) {
      result = position
    } else if (position instanceof Cesium.Cartesian3) {
      result = Transform.transformCartesianToWGS84(position)
    } else if (position instanceof Cesium.Cartographic) {
      result = Transform.transformCartographicToWGS84(position)
    }
    return result
  }

  /**
   * Normalizes an array or a semicolon-separated sequence of positions.
   * @param positions Ordered vertex positions.
   * @returns The normalized geographic positions in input order.
   */
  static parsePositions(positions: PositionsLike): Position[] {
    if (typeof positions === 'string') {
      if (positions.indexOf('#') >= 0) {
        throw new Error('the positions invalid')
      }
      positions = positions.split(';').filter((item) => !!item)
    }
    return positions.map((item: any) => {
      return this.parsePosition(item)
    })
  }

  /**
   * Parses point position to array.
   * @param position Geographic position.
   * @returns Numeric components of the point coord to array in input order.
   */
  static parsePointCoordToArray(position: PositionLike): number[] {
    position = this.parsePosition(position)
    return [position.lng, position.lat]
  }

  /**
   * Parses polyline positions to array.
   * @param positions Ordered vertex positions.
   * @returns Coordinate arrays in input order.
   */
  static parsePolylineCoordToArray(positions: PositionsLike) {
    let result: number[][] = []
    positions = this.parsePositions(positions)
    positions.forEach((item: any) => {
      result.push([item.lng, item.lat])
    })
    return result
  }

  /**
   * Parses polygon positions to array.
   * @param positions Ordered vertex positions.
   * @param loop Loop.
   * @returns Polygon rings as arrays of numeric coordinates.
   */
  static parsePolygonCoordToArray(
    positions: PositionsLike,
    loop: boolean = false
  ) {
    let result: number[][] = []
    positions = this.parsePositions(positions)
    positions.forEach((item: any) => {
      result.push([item.lng, item.lat])
    })
    if (loop && result.length > 0) {
      result.push(result[0])
    }
    return [result]
  }
}

export default Parse
