/**
 * @Author : Caven Chen
 */

import type Position from '../../position/Position'
import type { PositionLike } from '../../../types'
import { Cesium } from '../../../libs'
import Overlay from '../Overlay'
import State from '../../state/State'
import Parse from '../../parse/Parse'
import { Util } from '../../utils'
import { Transform } from '../../transform'

/** Renders a circle overlay on a map layer. */
class Circle extends Overlay<import('cesium').Entity> {
  /** Geographic center of the geometry. */
  _center: Position

  /** Radius used by Circle. */
  _radius: number

  /** Rotate amount used by Circle. */
  _rotateAmount: number

  /** St rotation used by Circle. */
  _stRotation: number

  /**
   * Initializes Circle with its Cesium Entity instance.
   * @param center Geographic center.
   * @param radius Radius.
   */
  constructor(center: PositionLike, radius: number) {
    super()
    this._delegate = new Cesium.Entity({ ellipse: {} })
    this._center = Parse.parsePosition(center)
    this._radius = +radius || 0
    this._rotateAmount = 0
    this._stRotation = 0
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this circle.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('circle')
  }

  /**
   * Updates the geographic center for this circle.
   * @param center Geographic center.
   */
  set center(center: PositionLike) {
    this._center = Parse.parsePosition(center)
    this._delegate.position = Transform.transformWGS84ToCartesian(this._center)
  }

  /**
   * Returns the geographic center for this circle.
   * @returns Geographic center.
   */
  get center(): Position {
    return this._center
  }

  /**
   * Updates the radius for this circle.
   * @param radius Radius.
   */
  set radius(radius: number) {
    this._radius = +radius
    this._delegate.ellipse.semiMajorAxis = this._radius
    this._delegate.ellipse.semiMinorAxis = this._radius
  }

  /**
   * Returns the radius for this circle.
   * @returns Radius.
   */
  get radius(): number {
    return this._radius
  }

  /**
   * Updates the rotate amount for this circle.
   * @param amount Amount.
   */
  set rotateAmount(amount: number) {
    this._rotateAmount = +amount
    this._delegate.ellipse.stRotation = new Cesium.CallbackProperty(() => {
      this._stRotation += this._rotateAmount
      if (this._stRotation >= 360 || this._stRotation <= -360) {
        this._stRotation = 0
      }
      return Cesium.Math.toRadians(this._stRotation)
    }, false)
  }

  /**
   * Returns the rotate amount for this circle.
   * @returns Rotate amount.
   */
  get rotateAmount(): number {
    return this._rotateAmount
  }

  /**
   * Prepares the renderable geometry and appearance before the overlay enters its layer.
   */
  _mountedHook(): void {
    /**
     * set the location
     */
    this.center = this._center
    this.radius = this._radius
  }

  /**
   * Configures the text and appearance of the attached label.
   * @param text Text displayed by the label.
   * @param textStyle Label graphics options.
   * @returns This instance for chaining.
   */
  setLabel(text: string, textStyle?: Record<string, any>): this {
    this._delegate.position = Transform.transformWGS84ToCartesian(this._center)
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
  setStyle(
    style: import('cesium').EllipseGraphics.ConstructorOptions &
      Record<string, unknown>
  ): this {
    if (!style || Object.keys(style).length === 0) {
      return this
    }
    delete style['center']
    Util.merge(this._style, style)
    Util.merge(this._delegate.ellipse, style)
    return this
  }
}

Overlay.registerType('circle')

export default Circle
