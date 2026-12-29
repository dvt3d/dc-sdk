/**
 * @Author : Caven Chen
 */

import type Position from '../../position/Position'
import type { PositionLike } from '../../../types'
import { Cesium } from '../../../libs'
import Overlay from '../Overlay'
import Parse from '../../parse/Parse'
import State from '../../state/State'
import { Transform } from '../../transform'
import { Util } from '../../utils'

/** Renders a custom billboard overlay on a map layer. */
class CustomBillboard extends Overlay<import('cesium').Entity> {
  /** Parsed WGS84 coordinates and orientation. */
  _position: Position

  /** Icon used by CustomBillboard. */
  _icon: string | HTMLCanvasElement | HTMLImageElement

  /** Size used by CustomBillboard. */
  _size: number[]

  /**
   * Initializes CustomBillboard with its Cesium Entity instance.
   * @param position Geographic position.
   * @param icon Image source.
   */
  constructor(
    position: PositionLike,
    icon: string | HTMLCanvasElement | HTMLImageElement
  ) {
    super()
    this._delegate = new Cesium.Entity({ billboard: {} })
    this._position = Parse.parsePosition(position)
    this._icon = icon
    this._size = [32, 32]
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this custom billboard.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('custom_billboard')
  }

  /**
   * Updates the geographic position for this custom billboard.
   * @param position Geographic position.
   */
  set position(position: PositionLike) {
    this._position = Parse.parsePosition(position)
    this._delegate.position = Transform.transformWGS84ToCartesian(
      this._position
    )
  }

  /**
   * Returns the geographic position for this custom billboard.
   * @returns Geographic position.
   */
  get position(): Position {
    return this._position
  }

  /**
   * Updates the image source for this custom billboard.
   * @param icon Image source.
   */
  set icon(icon: string | HTMLCanvasElement | HTMLImageElement) {
    this._icon = icon
    this._delegate.billboard.image = this._icon
  }

  /**
   * Returns the image source for this custom billboard.
   * @returns Image source.
   */
  get icon(): string | HTMLCanvasElement | HTMLImageElement {
    return this._icon
  }

  /**
   * Updates the display dimensions for this custom billboard.
   * @param size Width and height in pixels.
   */
  set size(size: number[]) {
    if (!Array.isArray(size)) {
      throw new Error('CustomBillboard: the size invalid')
    }
    this._size = size
    this._delegate.billboard.width = this._size[0] || 32
    this._delegate.billboard.height = this._size[1] || 32
  }

  /**
   * Returns the display dimensions for this custom billboard.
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
   * Configures the text and appearance of the attached label.
   * @param text Text displayed by the label.
   * @param textStyle Label graphics options.
   * @returns This instance for chaining.
   */
  setLabel(text: string, textStyle?: Record<string, any>): this {
    this._delegate.label = {
      ...textStyle,
      text: text,
    }
    return this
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

  /**
   * Sets VLine style.
   * @param style Rendering options.
   * @returns This instance for chaining.
   */
  setVLine(style: Record<string, any> = {}): this {
    if (this._position.alt > 0 && !this._delegate.polyline) {
      let position = this._position.copy()
      position.alt = style.height || 0
      this._delegate.polyline = {
        ...style,
        positions: Transform.transformWGS84ArrayToCartesianArray([
          position,
          this._position,
        ]),
      }
    }
    return this
  }

  /**
   * Configures bottom circle for CustomBillboard.
   * @param radius Radius.
   * @param style Rendering options.
   * @param rotateAmount Rotate amount.
   * @returns This instance for chaining.
   */
  setBottomCircle(
    radius: number,
    style: Record<string, any> = {},
    rotateAmount: number = 0
  ): this {
    let stRotation = 0
    let amount = rotateAmount
    this._delegate.ellipse = {
      ...style,
      semiMajorAxis: radius,
      semiMinorAxis: radius,
      stRotation: new Cesium.CallbackProperty(() => {
        stRotation += amount
        if (stRotation >= 360 || stRotation <= -360) {
          stRotation = 0
        }
        return stRotation
      }, false),
    }
    return this
  }
}

Overlay.registerType('custom_billboard')

export default CustomBillboard
