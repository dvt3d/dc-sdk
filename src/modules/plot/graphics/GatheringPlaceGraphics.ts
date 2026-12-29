/**
 * @Author : Caven Chen
 */

import { Cesium } from '../../../libs'
import Parse from '../../parse/Parse'
import { Transform } from '../../transform'
import { PlotUtil } from '../../utils'

const HALF_PI = Math.PI / 2

const FITTING_COUNT = 100

/** GatheringPlaceGraphics manages gathering place graphics state and operations. */
class GatheringPlaceGraphics {
  /** Ordered vertices used to construct the geometry. */
  _positions: import('cesium').Cartesian3[]

  /** T used by GatheringPlaceGraphics. */
  t: number

  /**
   * Initializes GatheringPlaceGraphics.
   * @param options Configuration options.
   */
  constructor(options: Record<string, any> = {}) {
    this._positions = options?.positions || []
    this.t = 0.4
  }

  /**
   * Updates the ordered vertex positions for this gathering place graphics.
   * @param positions Ordered vertex positions.
   */
  set positions(positions: import('cesium').Cartesian3[]) {
    this._positions = positions
  }

  /**
   * Returns the ordered vertex positions for this gathering place graphics.
   * @returns Ordered vertex positions.
   */
  get positions(): import('cesium').Cartesian3[] {
    return this._positions
  }

  /**
   * Returns the hierarchy for this gathering place graphics.
   * @returns Hierarchy.
   */
  get hierarchy(): import('cesium').PolygonHierarchy {
    return this._createHierarchy()
  }

  /**
   * Creates hierarchy for GatheringPlaceGraphics.
   * @returns A polygon hierarchy constructed from the sampled boundary.
   */
  _createHierarchy() {
    let pnts = Parse.parsePolygonCoordToArray(
      Transform.transformCartesianArrayToWGS84Array(this._positions)
    )[0]
    if (this._positions.length === 2) {
      let mid = PlotUtil.mid(pnts[0], pnts[1])
      let d = PlotUtil.distance(pnts[0], mid) / 0.9
      let pnt = PlotUtil.getThirdPoint(pnts[0], mid, HALF_PI, d, true)
      pnts = [pnts[0], pnt, pnts[1]]
    }
    let mid = PlotUtil.mid(pnts[0], pnts[2])
    pnts.push(mid, pnts[0], pnts[1])
    let normals: number[][] = []
    for (let i = 0; i < pnts.length - 2; i++) {
      let pnt1 = pnts[i]
      let pnt2 = pnts[i + 1]
      let pnt3 = pnts[i + 2]
      let normalPoints = PlotUtil.getBisectorNormals(this.t, pnt1, pnt2, pnt3)
      normals = normals.concat(normalPoints)
    }
    let count = normals.length
    normals = [normals[count - 1]].concat(normals.slice(0, count - 1))
    let pList = []
    for (let i = 0; i < pnts.length - 2; i++) {
      let pnt1 = pnts[i]
      let pnt2 = pnts[i + 1]
      pList.push(pnt1)
      for (let t = 0; t <= FITTING_COUNT; t++) {
        let pnt = PlotUtil.getCubicValue(
          t / FITTING_COUNT,
          pnt1,
          normals[i * 2],
          normals[i * 2 + 1],
          pnt2
        )
        pList.push(pnt)
      }
      pList.push(pnt2)
    }
    return new Cesium.PolygonHierarchy(
      Transform.transformWGS84ArrayToCartesianArray(Parse.parsePositions(pList))
    )
  }
}

export default GatheringPlaceGraphics
