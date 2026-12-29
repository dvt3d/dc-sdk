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

/** Renders a custom label overlay on a map layer. */
class CustomLabel extends Overlay<import('cesium').Entity> {
  /** Parsed WGS84 coordinates and orientation. */
  _position: Position

  /** Text used by CustomLabel. */
  _text: string

  /**
   * Initializes CustomLabel with its Cesium Entity instance.
   * @param position Geographic position.
   * @param text Text displayed by the label.
   */
  constructor(position: PositionLike, text: string) {
    super()
    this._delegate = new Cesium.Entity({ label: {} })
    this._position = Parse.parsePosition(position)
    this._text = text
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this custom label.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('custom_label')
  }

  /**
   * Updates the geographic position for this custom label.
   * @param position Geographic position.
   */
  set position(position: PositionLike) {
    this._position = Parse.parsePosition(position)
    this._delegate.position = Transform.transformWGS84ToCartesian(
      this._position
    )
  }

  /**
   * Returns the geographic position for this custom label.
   * @returns Geographic position.
   */
  get position(): Position {
    return this._position
  }

  /**
   * Updates the text for this custom label.
   * @param text Text displayed by the label.
   */
  set text(text: string) {
    this._text = text
    this._delegate.label.text = this._text
  }

  /**
   * Returns the text for this custom label.
   * @returns Text.
   */
  get text(): string {
    return this._text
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
    this.text = this._text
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
    delete style['text']
    Util.merge(this._style, style)
    Util.merge(this._delegate.label, style)
    return this
  }

  /**
   * Sets  VLine style.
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
   * Sets bottom circle.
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

Overlay.registerType('custom_label')

export default CustomLabel
