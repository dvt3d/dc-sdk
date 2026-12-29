/**
 * @Author : Caven Chen
 */

import type Position from '../../position/Position'
import type { PositionsLike } from '../../../types'
import { Cesium } from '../../../libs'
import Overlay from '../Overlay'
import Parse from '../../parse/Parse'
import State from '../../state/State'
import { Transform } from '../../transform'
import { Util, PlotUtil } from '../../utils'

const HALF_PI = Math.PI / 2

const FITTING_COUNT = 100

/** Renders a gathering place overlay on a map layer. */
class GatheringPlace extends Overlay<import('cesium').Entity> {
  /** Geographic positions normalized to WGS84. */
  _positions: Position[]

  /** T used by GatheringPlace. */
  t: number

  /**
   * Initializes GatheringPlace with its Cesium Entity instance.
   * @param positions Ordered vertex positions.
   */
  constructor(positions: PositionsLike) {
    super()
    this._positions = Parse.parsePositions(positions)
    this._delegate = new Cesium.Entity({ polygon: {} })
    this.t = 0.4
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this gathering place.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('gathering_place')
  }

  /**
   * Updates the ordered vertex positions for this gathering place.
   * @param positions Ordered vertex positions.
   */
  set positions(positions: PositionsLike) {
    this._positions = Parse.parsePositions(positions)
    this._delegate.polygon.hierarchy = this._getHierarchy()
  }

  /**
   * Returns the ordered vertex positions for this gathering place.
   * @returns Ordered vertex positions.
   */
  get positions(): Position[] {
    return this._positions
  }

  /**
   * Retrieves hierarchy for GatheringPlace.
   * @returns Polygon rings for the current vertices.
   */
  _getHierarchy() {
    let pnts = Parse.parsePolygonCoordToArray(this._positions)[0]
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

  /**
   * Prepares the renderable geometry and appearance before the overlay enters its layer.
   */
  _mountedHook(): void {
    /**
     *  set the location
     */
    this.positions = this._positions
  }

  /**
   * Configures the text and appearance of the attached label.
   * @param text Text displayed by the label.
   * @param textStyle Label graphics options.
   * @returns This instance for chaining.
   */
  setLabel(text: string, textStyle?: Record<string, any>): this {
    return this
  }

  /**
   * Applies rendering options to the current graphics.
   * @param style Rendering options.
   * @returns This instance for chaining.
   */
  setStyle(style: Record<string, any>): this {
    if (Object.keys(style).length === 0) {
      return this
    }
    delete style['positions']
    Util.merge(this._style, style)
    Util.merge(this._delegate.polygon, style)
    return this
  }
}

Overlay.registerType('gathering_place')

export default GatheringPlace
