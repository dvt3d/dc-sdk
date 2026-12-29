/**
 * @Author : Caven Chen
 */

import type Position from '../../position/Position'
import type { PositionsLike } from '../../../types'
import { Cesium } from '../../../libs'
import Overlay from '../Overlay'
import State from '../../state/State'
import Parse from '../../parse/Parse'
import { Transform } from '../../transform'
import { Util } from '../../utils'

/** Renders a trail line primitive overlay on a map layer. */
class TrailLinePrimitive extends Overlay {
  /** Geographic positions normalized to WGS84. */
  _positions: Position[]

  /** Width used by TrailLinePrimitive. */
  _width: number

  /**
   * Initializes TrailLinePrimitive with its Cesium Primitive instance.
   * @param positions Ordered vertex positions.
   * @param width Width.
   */
  constructor(positions: PositionsLike, width: number = 1) {
    super()
    this._positions = Parse.parsePositions(positions)
    this._width = width
    this._delegate = new Cesium.Primitive({
      geometryInstances: new Cesium.GeometryInstance({
        geometry: {},
      }),
    })
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this trail line primitive.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('trail_line_primitive')
  }

  /**
   * Updates the ordered vertex positions for this trail line primitive.
   * @param positions Ordered vertex positions.
   */
  set positions(positions: PositionsLike) {
    this._positions = Parse.parsePositions(positions)
    this._delegate.geometryInstances.geometry = new Cesium.PolylineGeometry({
      positions: Transform.transformWGS84ArrayToCartesianArray(this._positions),
      width: this._width,
    })
  }

  /**
   * Returns the ordered vertex positions for this trail line primitive.
   * @returns Ordered vertex positions.
   */
  get positions(): Position[] {
    return this._positions
  }

  /**
   * Configures appearance for TrailLinePrimitive.
   */
  _setAppearance(): void {
    this._delegate.appearance = new Cesium.PolylineMaterialAppearance({
      material: Cesium.Material.fromType('PolylineTrail', {
        color: this._style?.color || new Cesium.Color(1.0, 0.0, 0.0, 0.7),
        speed: this._style?.speed || 5,
      }),
    })
  }

  /**
   * Prepares the renderable geometry and appearance before the overlay enters its layer.
   */
  _mountedHook(): void {
    /**
     *  set the positions
     */
    this.positions = this._positions
    /**
     * set the appearance
     */
    !this._delegate.appearance && this._setAppearance()
  }

  /**
   * Applies rendering options to the current graphics.
   * @param style Rendering options.
   * @returns This instance for chaining.
   */
  setStyle(style: Record<string, any> = {}): this {
    if (Object.keys(style).length === 0) {
      return this
    }
    Util.merge(this._style, style)
    style.classificationType &&
      (this._delegate.classificationType = this._style.classificationType)
    this._setAppearance()
    return this
  }
}

Overlay.registerType('trail_line_primitive')

export default TrailLinePrimitive
