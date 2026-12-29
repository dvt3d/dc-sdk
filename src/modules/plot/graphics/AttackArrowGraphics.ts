/**
 * @Author : Caven Chen
 */

import { Cesium } from '../../../libs'
import Parse from '../../parse/Parse'
import { Transform } from '../../transform'
import { PlotUtil } from '../../utils'

const HALF_PI = Math.PI / 2

/** AttackArrowGraphics manages attack arrow graphics state and operations. */
class AttackArrowGraphics {
  /** Ordered vertices used to construct the geometry. */
  _positions: import('cesium').Cartesian3[]

  /** Head height factor used by AttackArrowGraphics. */
  headHeightFactor: number

  /** Head width factor used by AttackArrowGraphics. */
  headWidthFactor: number

  /** Neck height factor used by AttackArrowGraphics. */
  neckHeightFactor: number

  /** Neck width factor used by AttackArrowGraphics. */
  neckWidthFactor: number

  /** Head tail factor used by AttackArrowGraphics. */
  headTailFactor: number

  /**
   * Initializes AttackArrowGraphics.
   * @param options Configuration options.
   */
  constructor(options: Record<string, any> = {}) {
    this._positions = options?.positions || []
    this.headHeightFactor = 0.18
    this.headWidthFactor = 0.3
    this.neckHeightFactor = 0.85
    this.neckWidthFactor = 0.15
    this.headTailFactor = 0.8
  }

  /**
   * Updates the ordered vertex positions for this attack arrow graphics.
   * @param positions Ordered vertex positions.
   */
  set positions(positions: import('cesium').Cartesian3[]) {
    this._positions = positions
  }

  /**
   * Returns the ordered vertex positions for this attack arrow graphics.
   * @returns Ordered vertex positions.
   */
  get positions(): import('cesium').Cartesian3[] {
    return this._positions
  }

  /**
   * Returns the hierarchy for this attack arrow graphics.
   * @returns Hierarchy.
   */
  get hierarchy(): import('cesium').PolygonHierarchy {
    return this._createHierarchy()
  }

  /**
   * Retrieves arrow head points for AttackArrowGraphics.
   * @param points Ordered input points.
   * @param tailLeft Tail left.
   * @param tailRight Tail right.
   * @returns Ordered coordinate pairs for the arrow head points.
   */
  _getArrowHeadPoints(
    points: number[][],
    tailLeft: number[],
    tailRight: number[]
  ) {
    let len = PlotUtil.getBaseLength(points)
    let headHeight = len * this.headHeightFactor
    let headPnt = points[points.length - 1]
    len = PlotUtil.distance(headPnt, points[points.length - 2])
    let tailWidth = PlotUtil.distance(tailLeft, tailRight)
    if (headHeight > tailWidth * this.headTailFactor) {
      headHeight = tailWidth * this.headTailFactor
    }
    let headWidth = headHeight * this.headWidthFactor
    let neckWidth = headHeight * this.neckWidthFactor
    headHeight = headHeight > len ? len : headHeight
    let neckHeight = headHeight * this.neckHeightFactor
    let headEndPnt = PlotUtil.getThirdPoint(
      points[points.length - 2],
      headPnt,
      0,
      headHeight,
      true
    )
    let neckEndPnt = PlotUtil.getThirdPoint(
      points[points.length - 2],
      headPnt,
      0,
      neckHeight,
      true
    )
    let headLeft = PlotUtil.getThirdPoint(
      headPnt,
      headEndPnt,
      HALF_PI,
      headWidth,
      false
    )
    let headRight = PlotUtil.getThirdPoint(
      headPnt,
      headEndPnt,
      HALF_PI,
      headWidth,
      true
    )
    let neckLeft = PlotUtil.getThirdPoint(
      headPnt,
      neckEndPnt,
      HALF_PI,
      neckWidth,
      false
    )
    let neckRight = PlotUtil.getThirdPoint(
      headPnt,
      neckEndPnt,
      HALF_PI,
      neckWidth,
      true
    )
    return [neckLeft, headLeft, headPnt, headRight, neckRight]
  }

  /**
   * Retrieves arrow body points for AttackArrowGraphics.
   * @param points Ordered input points.
   * @param neckLeft Neck left.
   * @param neckRight Neck right.
   * @param tailWidthFactor Tail width factor.
   * @returns Ordered coordinate pairs for the arrow body points.
   */
  _getArrowBodyPoints(
    points: number[][],
    neckLeft: number[],
    neckRight: number[],
    tailWidthFactor: number
  ) {
    let allLen = PlotUtil.wholeDistance(points)
    let len = PlotUtil.getBaseLength(points)
    let tailWidth = len * tailWidthFactor
    let neckWidth = PlotUtil.distance(neckLeft, neckRight)
    let widthDif = (tailWidth - neckWidth) / 2
    let tempLen = 0
    let leftBodyPnts = []
    let rightBodyPnts = []
    for (let i = 1; i < points.length - 1; i++) {
      let angle =
        PlotUtil.getAngleOfThreePoints(
          points[i - 1],
          points[i],
          points[i + 1]
        ) / 2
      tempLen += PlotUtil.distance(points[i - 1], points[i])
      let w = (tailWidth / 2 - (tempLen / allLen) * widthDif) / Math.sin(angle)
      let left = PlotUtil.getThirdPoint(
        points[i - 1],
        points[i],
        Math.PI - angle,
        w,
        true
      )
      let right = PlotUtil.getThirdPoint(
        points[i - 1],
        points[i],
        angle,
        w,
        false
      )
      leftBodyPnts.push(left)
      rightBodyPnts.push(right)
    }
    return leftBodyPnts.concat(rightBodyPnts)
  }

  /**
   * Creates hierarchy for AttackArrowGraphics.
   * @returns A polygon hierarchy constructed from the sampled boundary.
   */
  _createHierarchy() {
    let pnts = Parse.parsePolygonCoordToArray(
      Transform.transformCartesianArrayToWGS84Array(this._positions)
    )[0]
    let tailLeft = pnts[0]
    let tailRight = pnts[1]
    if (PlotUtil.isClockWise(pnts[0], pnts[1], pnts[2])) {
      tailLeft = pnts[1]
      tailRight = pnts[0]
    }
    let midTail = PlotUtil.mid(tailLeft, tailRight)
    let bonePnts = [midTail].concat(pnts.slice(2))
    let headPnts = this._getArrowHeadPoints(bonePnts, tailLeft, tailRight)
    let neckLeft = headPnts[0]
    let neckRight = headPnts[4]
    let tailWidthFactor =
      PlotUtil.distance(tailLeft, tailRight) / PlotUtil.getBaseLength(bonePnts)
    let bodyPnts = this._getArrowBodyPoints(
      bonePnts,
      neckLeft,
      neckRight,
      tailWidthFactor
    )
    let count = bodyPnts.length
    let leftPnts = [tailLeft].concat(bodyPnts.slice(0, count / 2))
    leftPnts.push(neckLeft)
    let rightPnts = [tailRight].concat(bodyPnts.slice(count / 2, count))
    rightPnts.push(neckRight)
    leftPnts = PlotUtil.getQBSplinePoints(leftPnts)
    rightPnts = PlotUtil.getQBSplinePoints(rightPnts)
    return new Cesium.PolygonHierarchy(
      Transform.transformWGS84ArrayToCartesianArray(
        Parse.parsePositions(leftPnts.concat(headPnts, rightPnts.reverse()))
      )
    )
  }
}

export default AttackArrowGraphics
