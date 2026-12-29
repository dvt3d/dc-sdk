/**
 * @Author : Caven Chen
 */

import type { PositionLike } from '../../types'
import { Cesium } from '../../libs'
import { Transform } from '../transform'
import Parse from '../parse/Parse'
import Position from '../position/Position'

/**
 * Finds the midpoint along the ellipsoid geodesic between two positions.
 * @param start First endpoint.
 * @param end Second endpoint.
 * @returns The midpoint along the ellipsoid geodesic.
 */
export default function midPosition(start: PositionLike, end: PositionLike) {
  const startPosition = Transform.transformWGS84ToCartographic(
    Parse.parsePosition(start)
  )
  const endPosition = Transform.transformWGS84ToCartographic(
    Parse.parsePosition(end)
  )
  let mc = new Cesium.EllipsoidGeodesic(
    startPosition,
    endPosition
  ).interpolateUsingFraction(0.5)

  return new Position(
    Cesium.Math.toDegrees(mc.longitude),
    Cesium.Math.toDegrees(mc.latitude),
    mc.height
  )
}
