/**
 * @Author : Caven Chen
 */

import type Position from '../../position/Position'
import type { PositionLike } from '../../../types'
import Overlay from '../Overlay'
import State from '../../state/State'
import Parse from '../../parse/Parse'
import { Transform } from '../../transform'
import { Util } from '../../utils'

/** Renders a cloud primitive overlay on a map layer. */
class CloudPrimitive extends Overlay {
  /** Parsed WGS84 coordinates and orientation. */
  _position: Position

  /**
   * Initializes CloudPrimitive.
   * @param position Geographic position.
   */
  constructor(position: PositionLike) {
    super()
    this._position = Parse.parsePosition(position)
    this._delegate = {
      position: undefined,
      scale: { x: 12, y: 8 },
    }
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this cloud primitive.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('cloud_primitive')
  }

  /**
   * Updates the geographic position for this cloud primitive.
   * @param position Geographic position.
   */
  set position(position: PositionLike) {
    this._position = Parse.parsePosition(position)
    this._delegate.position = Transform.transformWGS84ToCartesian(
      this._position
    )
  }

  /**
   * Returns the geographic position for this cloud primitive.
   * @returns Geographic position.
   */
  get position(): Position {
    return this._position
  }

  /**
   * Prepares the renderable geometry and appearance before the overlay enters its layer.
   */
  _mountedHook(): void {
    /**
     * set the location
     */
    this.position = this._position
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
    delete style['position']
    Util.merge(this._style, style)
    Util.merge(this._delegate, style)
    return this
  }
}

Overlay.registerType('cloud_primitive')

export default CloudPrimitive
