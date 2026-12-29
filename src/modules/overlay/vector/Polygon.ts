/**
 * @Author : Caven Chen
 */

import type Position from '../../position/Position'
import type * as C from 'cesium'
import type { PositionsLike } from '../../../types'
import { Cesium } from '../../../libs'
import Overlay from '../Overlay'
import State from '../../state/State'
import Parse from '../../parse/Parse'
import { Util } from '../../utils'
import { Transform } from '../../transform'
import { center, area } from '../../math'

/** Renders a polygon overlay on a map layer. */
class Polygon extends Overlay<import('cesium').Entity> {
  /** Geographic positions normalized to WGS84. */
  _positions: Position[]

  /** Interior rings excluded from the polygon. */
  _holes: Position[][]

  /**
   * Initializes Polygon with its Cesium Entity instance.
   * @param positions Ordered vertex positions.
   */
  constructor(positions: PositionsLike) {
    super()
    this._delegate = new Cesium.Entity({ polygon: {} })
    this._positions = Parse.parsePositions(positions)
    this._holes = []
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this polygon.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('polygon')
  }

  /**
   * Updates the ordered vertex positions for this polygon.
   * @param positions Ordered vertex positions.
   */
  set positions(positions: PositionsLike) {
    this._positions = Parse.parsePositions(positions)
    this._delegate.polygon.hierarchy = this._computeHierarchy()
  }

  /**
   * Returns the ordered vertex positions for this polygon.
   * @returns Ordered vertex positions.
   */
  get positions(): Position[] {
    return this._positions
  }

  /**
   * Updates the interior polygon rings for this polygon.
   * @param holes Interior polygon rings.
   */
  set holes(holes: PositionsLike[]) {
    if (holes && holes.length) {
      this._holes = holes.map((item: any) => Parse.parsePositions(item))
      this._delegate.polygon.hierarchy = this._computeHierarchy()
    }
  }

  /**
   * Returns the interior polygon rings for this polygon.
   * @returns Interior polygon rings.
   */
  get holes(): Position[][] {
    return this._holes
  }

  /**
   * Returns the geographic center for this polygon.
   * @returns Geographic center.
   */
  get center(): Position {
    return center([...this._positions, this._positions[0]])
  }

  /**
   * Returns the area for this polygon.
   * @returns Area.
   */
  get area(): number {
    return area(this._positions)
  }

  /**
   * Computes hierarchy for Polygon.
   * @returns An outer boundary and its associated holes.
   */
  _computeHierarchy() {
    let result = new Cesium.PolygonHierarchy()
    result.positions = Transform.transformWGS84ArrayToCartesianArray(
      this._positions
    )
    result.holes = this._holes.map(
      (item: any) =>
        new Cesium.PolygonHierarchy(
          Transform.transformWGS84ArrayToCartesianArray(item)
        )
    )
    return result
  }

  /**
   * Prepares the renderable geometry and appearance before the overlay enters its layer.
   */
  _mountedHook(): void {
    /**
     *  initialize the Overlay parameter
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
    this._delegate.position = Transform.transformWGS84ToCartesian(this.center)
    this._delegate.label = {
      text: text,
      ...textStyle,
    }
    return this
  }

  /**
   * Applies rendering options to the current graphics.
   * @param style Rendering options.
   * @returns This instance for chaining.
   */
  setStyle(
    style: import('cesium').PolygonGraphics.ConstructorOptions &
      Record<string, unknown>
  ): this {
    if (!style || Object.keys(style).length === 0) {
      return this
    }
    delete style['positions']
    Util.merge(this._style, style)
    Util.merge(this._delegate.polygon, style)
    return this
  }

  /**
   * Creates an overlay from the supplied Cesium entity.
   * @param entity Source Cesium entity.
   * @returns The new Polygon instance.
   */
  static fromEntity(entity: C.Entity) {
    let polygon = undefined
    let now = Cesium.JulianDate.now()
    if (entity.polygon) {
      let positions = Transform.transformCartesianArrayToWGS84Array(
        entity.polygon!.hierarchy!.getValue(now).positions
      )
      polygon = new Polygon(positions)
      polygon.attr = {
        ...entity?.properties?.getValue(now),
      }
    }
    return polygon
  }
}

Overlay.registerType('polygon')

export default Polygon
