/**
 * @Author : Caven Chen
 */

import type { PositionLike } from '../../types'
import { Cesium } from '../../libs'
import { Transform } from '../transform'
import Parse from '../parse/Parse'

/**
 * Computes the direction of travel between two geographic positions.
 * @param start First endpoint.
 * @param end Second endpoint.
 * @returns Clockwise heading from local north, in radians.
 */
export default function heading(start: PositionLike, end: PositionLike) {
  let startPosition = start
  let endPosition = end
  if (!startPosition || !endPosition) {
    return 0
  }

  if (!(startPosition instanceof Cesium.Cartesian3)) {
    startPosition = Parse.parsePosition(start)
    startPosition = Transform.transformWGS84ToCartesian(startPosition)
  }

  if (!(endPosition instanceof Cesium.Cartesian3)) {
    endPosition = Parse.parsePosition(end)
    endPosition = Transform.transformWGS84ToCartesian(endPosition)
  }

  let ff = Cesium.Transforms.eastNorthUpToFixedFrame(startPosition)
  let v = Cesium.Cartesian3.subtract(
    endPosition,
    startPosition,
    new Cesium.Cartesian3()
  )
  let vector = Cesium.Matrix4.multiplyByPointAsVector(
    Cesium.Matrix4.inverse(ff, new Cesium.Matrix4()),
    v,
    new Cesium.Cartesian3()
  )

  let heading = Math.atan2(vector.y, vector.x) - Cesium.Math.PI_OVER_TWO

  heading = Cesium.Math.TWO_PI - Cesium.Math.zeroToTwoPi(heading)

  return isNaN(heading) ? 0 : heading
}
