/**
 * @Author : Caven Chen
 */

import type Position from '../../position/Position'
import type { PositionLike } from '../../../types'
import { Cesium } from '../../../libs'
import Overlay from '../Overlay'
import DynamicOverlay from './DynamicOverlay'
import Parse from '../../parse/Parse'
import State from '../../state/State'
import { Transform } from '../../transform'
import { Util } from '../../utils'

/** DynamicBillboard specializes DynamicOverlay for dynamic billboard. */
class DynamicBillboard extends DynamicOverlay {
  /** Parsed WGS84 coordinates and orientation. */
  _position: Position

  /** Icon used by DynamicBillboard. */
  _icon: string | HTMLCanvasElement | HTMLImageElement

  /** Size used by DynamicBillboard. */
  _size: number[]

  /**
   * Initializes DynamicBillboard with its Cesium Entity instance.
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
    this._delegate = new Cesium.Entity({ billboard: {} })
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this dynamic billboard.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('dynamic_billboard')
  }

  /**
   * Updates the image source for this dynamic billboard.
   * @param icon Image source.
   */
  set icon(icon: string | HTMLCanvasElement | HTMLImageElement) {
    this._icon = icon
    this._delegate.billboard.image = this._icon
  }

  /**
   * Returns the image source for this dynamic billboard.
   * @returns Image source.
   */
  get icon(): string | HTMLCanvasElement | HTMLImageElement {
    return this._icon
  }

  /**
   * Updates the display dimensions for this dynamic billboard.
   * @param size Width and height in pixels.
   */
  set size(size: number[]) {
    if (!Array.isArray(size)) {
      throw new Error('DynamicBillboard: the size invalid')
    }
    this._size = size
    this._delegate.billboard.width = this._size[0] || 32
    this._delegate.billboard.height = this._size[1] || 32
  }

  /**
   * Returns the display dimensions for this dynamic billboard.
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
    this._sampledPosition.forwardExtrapolationType =
      Cesium.ExtrapolationType.HOLD
    this._startTime = Cesium.JulianDate.now()
    this._sampledPosition.addSample(
      this._startTime,
      Transform.transformWGS84ToCartesian(this._position)
    )
    this._delegate.position = this._sampledPosition
    this._cache.push(this._startTime)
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
    delete style['image'] && delete style['width'] && delete style['height']
    Util.merge(this._style, style)
    Util.merge(this._delegate.billboard, style)
    return this
  }
}

Overlay.registerType('dynamic_billboard')

export default DynamicBillboard
