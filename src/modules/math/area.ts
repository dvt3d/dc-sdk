/**
 * @Author : Caven Chen
 */

import type Position from '../position/Position'
import { Cesium } from '../../libs'
import { Transform } from '../transform'

/**
 * Computes the area of a triangle from three Cartesian vertices.
 * @param p0 P0.
 * @param p1 P1.
 * @param p2 P2.
 * @returns The area of the triangle.
 */
function triangleArea(
  p0: import('cesium').Cartesian3,
  p1: import('cesium').Cartesian3,
  p2: import('cesium').Cartesian3
) {
  let v0 = Cesium.Cartesian3.subtract(p0, p1, new Cesium.Cartesian3())
  let v1 = Cesium.Cartesian3.subtract(p2, p1, new Cesium.Cartesian3())
  let cross = Cesium.Cartesian3.cross(v0, v1, v0)
  return Cesium.Cartesian3.magnitude(cross) * 0.5
}

/**
 * Sums the triangle areas of a coplanar polygon in square meters.
 * @param positions Ordered vertex positions.
 * @returns The enclosed area in square meters.
 */
export default function area(
  positions: Position[] | import('cesium').Cartesian3[]
) {
  let result = 0
  if (!Array.isArray(positions)) {
    return result
  }
  if (positions.length < 3) return 0
  const vertices =
    positions[0] instanceof Cesium.Cartesian3
      ? (positions as import('cesium').Cartesian3[])
      : Transform.transformWGS84ArrayToCartesianArray(positions as Position[])
  let geometry = Cesium.CoplanarPolygonGeometry.createGeometry(
    Cesium.CoplanarPolygonGeometry.fromPositions({
      positions: vertices,
      vertexFormat: Cesium.VertexFormat.POSITION_ONLY,
    })
  )
  if (!geometry?.indices || !geometry.attributes.position) {
    return result
  }
  let flatPositions = geometry.attributes.position.values as number[]
  let indices = geometry.indices
  for (let i = 0; i < indices.length; i += 3) {
    let p0 = Cesium.Cartesian3.unpack(
      flatPositions,
      indices[i] * 3,
      new Cesium.Cartesian3()
    )
    let p1 = Cesium.Cartesian3.unpack(
      flatPositions,
      indices[i + 1] * 3,
      new Cesium.Cartesian3()
    )
    let p2 = Cesium.Cartesian3.unpack(
      flatPositions,
      indices[i + 2] * 3,
      new Cesium.Cartesian3()
    )
    result += triangleArea(p0, p1, p2)
  }
  return result
}
