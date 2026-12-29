/**
 * @Author : Caven Chen
 */

import type Position from '../../position/Position'
import type { PositionsLike } from '../../../types'
import Overlay from '../Overlay'
import State from '../../state/State'
import Parse from '../../parse/Parse'
import { Transform } from '../../transform'
import { Util } from '../../utils'
import { center, distance } from '../../math'

/** Renders a polyline primitive overlay on a map layer. */
class PolylinePrimitive extends Overlay {
  /** Geographic positions normalized to WGS84. */
  _positions: Position[]

  /**
   * Initializes PolylinePrimitive.
   * @param positions Ordered vertex positions.
   */
  constructor(positions: PositionsLike) {
    super()
    this._positions = Parse.parsePositions(positions)
    this._delegate = {
      positions: [],
    }
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this polyline primitive.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('polyline_primitive')
  }

  /**
   * Updates the ordered vertex positions for this polyline primitive.
   * @param positions Ordered vertex positions.
   */
  set positions(positions: PositionsLike) {
    this._positions = Parse.parsePositions(positions)
    this._delegate.positions = Transform.transformWGS84ArrayToCartesianArray(
      this._positions
    )
  }

  /**
   * Returns the ordered vertex positions for this polyline primitive.
   * @returns Ordered vertex positions.
   */
  get positions(): Position[] {
    return this._positions
  }

  /**
   * Returns the geographic center for this polyline primitive.
   * @returns Geographic center.
   */
  get center(): Position {
    return center(this._positions)
  }

  /**
   * Returns the distance for this polyline primitive.
   * @returns Distance.
   */
  get distance(): string {
    return distance(this._positions)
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
   * Applies rendering options to the current graphics.
   * @param style Rendering options.
   * @returns This instance for chaining.
   */
  setStyle(style: Record<string, any>): this {
    if (!style || Object.keys(style).length === 0) {
      return this
    }
    delete style['positions']
    Util.merge(this._style, style)
    Util.merge(this._delegate, style)
    return this
  }
}

Overlay.registerType('polyline_primitive')

export default PolylinePrimitive
