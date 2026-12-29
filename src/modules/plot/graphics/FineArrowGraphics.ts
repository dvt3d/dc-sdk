/**
 * @Author : Caven Chen
 */

import { Cesium } from '../../../libs'
import Parse from '../../parse/Parse'
import { Transform } from '../../transform'
import { PlotUtil } from '../../utils'

const HALF_PI = Math.PI / 2

/** FineArrowGraphics manages fine arrow graphics state and operations. */
class FineArrowGraphics {
  /** Ordered vertices used to construct the geometry. */
  _positions: import('cesium').Cartesian3[]

  /** Tail width factor used by FineArrowGraphics. */
  tailWidthFactor: number

  /** Neck width factor used by FineArrowGraphics. */
  neckWidthFactor: number

  /** Head width factor used by FineArrowGraphics. */
  headWidthFactor: number

  /** Head angle used by FineArrowGraphics. */
  headAngle: any

  /** Neck angle used by FineArrowGraphics. */
  neckAngle: any

  /**
   * Initializes FineArrowGraphics.
   * @param options Configuration options.
   */
  constructor(options: Record<string, any> = {}) {
    this._positions = options?.positions || []
    this.tailWidthFactor = 0.15
    this.neckWidthFactor = 0.2
    this.headWidthFactor = 0.25
    this.headAngle = Math.PI / 8.5
    this.neckAngle = Math.PI / 13
  }

  /**
   * Updates the ordered vertex positions for this fine arrow graphics.
   * @param positions Ordered vertex positions.
   */
  set positions(positions: import('cesium').Cartesian3[]) {
    this._positions = positions
  }

  /**
   * Returns the ordered vertex positions for this fine arrow graphics.
   * @returns Ordered vertex positions.
   */
  get positions(): import('cesium').Cartesian3[] {
    return this._positions
  }

  /**
   * Returns the hierarchy for this fine arrow graphics.
   * @returns Hierarchy.
   */
  get hierarchy(): import('cesium').PolygonHierarchy {
    return this._createHierarchy()
  }

  /**
   * Creates hierarchy for FineArrowGraphics.
   * @returns A polygon hierarchy constructed from the sampled boundary.
   */
  _createHierarchy() {
    let pnts = Parse.parsePolygonCoordToArray(
      Transform.transformCartesianArrayToWGS84Array(this._positions)
    )[0]
    let pnt1 = pnts[0]
    let pnt2 = pnts[1]
    let len = PlotUtil.getBaseLength(pnts)
    let tailWidth = len * this.tailWidthFactor
    let neckWidth = len * this.neckWidthFactor
    let headWidth = len * this.headWidthFactor
    let tailLeft = PlotUtil.getThirdPoint(pnt2, pnt1, HALF_PI, tailWidth, true)
    let tailRight = PlotUtil.getThirdPoint(
      pnt2,
      pnt1,
      HALF_PI,
      tailWidth,
      false
    )
    let headLeft = PlotUtil.getThirdPoint(
      pnt1,
      pnt2,
      this.headAngle,
      headWidth,
      false
    )
    let headRight = PlotUtil.getThirdPoint(
      pnt1,
      pnt2,
      this.headAngle,
      headWidth,
      true
    )
    let neckLeft = PlotUtil.getThirdPoint(
      pnt1,
      pnt2,
      this.neckAngle,
      neckWidth,
      false
    )
    let neckRight = PlotUtil.getThirdPoint(
      pnt1,
      pnt2,
      this.neckAngle,
      neckWidth,
      true
    )
    return new Cesium.PolygonHierarchy(
      Transform.transformWGS84ArrayToCartesianArray(
        Parse.parsePositions([
          tailLeft,
          neckLeft,
          headLeft,
          pnt2,
          headRight,
          neckRight,
          tailRight,
        ])
      )
    )
  }
}

export default FineArrowGraphics
