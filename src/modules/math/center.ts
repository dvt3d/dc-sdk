/**
 * @Author : Caven Chen
 */

import { Cesium } from '../../libs'
import { Transform } from '../transform'
import Position from '../position/Position'

/**
 * Finds the geographic center of the supplied vertices.
 * @param positions Ordered vertex positions.
 * @returns The geographic center of the supplied positions.
 */
export default function center(positions: Position[]) {
  if (positions && Array.isArray(positions)) {
    let heightMax = 0
    positions.forEach(
      ({ alt }: { alt: number }) => (heightMax = Math.max(heightMax, alt))
    )

    let boundingSphere = Cesium.BoundingSphere.fromPoints(
      Transform.transformWGS84ArrayToCartesianArray(positions)
    )
    const position = Transform.transformCartesianToWGS84(boundingSphere.center)
    position.alt = heightMax
    return position
  }

  return new Position()
}
