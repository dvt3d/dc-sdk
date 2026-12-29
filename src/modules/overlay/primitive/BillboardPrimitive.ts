/**
 * @Author : Caven Chen
 */

import type Position from '../../position/Position'
import type { PositionLike } from '../../../types'
import Overlay from '../Overlay'
import Parse from '../../parse/Parse'
import State from '../../state/State'
import { Transform } from '../../transform'
import { Util } from '../../utils'

/** Renders a billboard primitive overlay on a map layer. */
class BillboardPrimitive extends Overlay {
  /** Parsed WGS84 coordinates and orientation. */
  _position: Position

  /** Icon used by BillboardPrimitive. */
  _icon: string | HTMLCanvasElement | HTMLImageElement

  /** Size used by BillboardPrimitive. */
  _size: number[]

  /**
   * Initializes BillboardPrimitive.
   * @param position Geographic position.
   * @param icon Image source.
   */
  constructor(
    position: PositionLike,
    icon: string | HTMLCanvasElement | HTMLImageElement
  ) {
    super()
    this._position = Parse.parsePosition(position)
    this._icon = icon
    this._size = [32, 32]
    this._delegate = {
      position: undefined,
      image: undefined,
      width: 0,
      height: 0,
    }
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this billboard primitive.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('billboard_primitive')
  }

  /**
   * Updates the geographic position for this billboard primitive.
   * @param position Geographic position.
   */
  set position(position: PositionLike) {
    this._position = Parse.parsePosition(position)
    this._delegate.position = Transform.transformWGS84ToCartesian(
      this._position
    )
  }

  /**
   * Returns the geographic position for this billboard primitive.
   * @returns Geographic position.
   */
  get position(): Position {
    return this._position
  }

  /**
   * Updates the image source for this billboard primitive.
   * @param icon Image source.
   */
  set icon(icon: string | HTMLCanvasElement | HTMLImageElement) {
    this._icon = icon
    this._delegate.image = this._icon
  }

  /**
   * Returns the image source for this billboard primitive.
   * @returns Image source.
   */
  get icon(): string | HTMLCanvasElement | HTMLImageElement {
    return this._icon
  }

  /**
   * Updates the display dimensions for this billboard primitive.
   * @param size Width and height in pixels.
   */
  set size(size: number[]) {
    if (!Array.isArray(size)) {
      throw new Error('Billboard Primitive: the size invalid')
    }
    this._size = size
    this._delegate.width = this._size[0] || 32
    this._delegate.height = this._size[1] || 32
  }

  /**
   * Returns the display dimensions for this billboard primitive.
   * @returns Width and height in pixels.
   */
  get size(): number[] {
    return this._size
  }

  /**
   * Prepares the renderable geometry and appearance before the overlay enters its layer.
   */
  _mountedHook(): void {
    /**
     * set the location
     */
    this.position = this._position
    /**
     *  initialize the Overlay parameter
     */
    this.icon = this._icon
    this.size = this._size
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
    delete style['position'] &&
      delete style['image'] &&
      delete style['width'] &&
      delete style['height']
    Util.merge(this._style, style)
    Util.merge(this._delegate, style)
    return this
  }
}

Overlay.registerType('billboard_primitive')

export default BillboardPrimitive
