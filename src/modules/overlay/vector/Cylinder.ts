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

/** Renders a cylinder overlay on a map layer. */
class Cylinder extends Overlay<import('cesium').Entity> {
  /** Parsed WGS84 coordinates and orientation. */
  _position: Position

  /** Length used by Cylinder. */
  _length: number

  /** Top radius used by Cylinder. */
  _topRadius: number

  /** Bottom radius used by Cylinder. */
  _bottomRadius: number

  /**
   * Initializes Cylinder with its Cesium Entity instance.
   * @param position Geographic position.
   * @param length Length.
   * @param topRadius Top radius.
   * @param bottomRadius Bottom radius.
   */
  constructor(
    position: PositionLike,
    length: number,
    topRadius: number,
    bottomRadius: number
  ) {
    super()
    this._position = Parse.parsePosition(position)
    this._length = +length || 0
    this._topRadius = +topRadius || 0
    this._bottomRadius = +bottomRadius || 0
    this._delegate = new Cesium.Entity({ cylinder: {} })
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this cylinder.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('cylinder')
  }

  /**
   * Updates the geographic position for this cylinder.
   * @param position Geographic position.
   */
  set position(position: PositionLike) {
    this._position = Parse.parsePosition(position)
    this._delegate.position = Transform.transformWGS84ToCartesian(
      this._position
    )
    this._delegate.orientation = Cesium.Transforms.headingPitchRollQuaternion(
      Transform.transformWGS84ToCartesian(this._position),
      new Cesium.HeadingPitchRoll(
        Cesium.Math.toRadians(this._position.heading),
        Cesium.Math.toRadians(this._position.pitch),
        Cesium.Math.toRadians(this._position.roll)
      )
    )
  }

  /**
   * Returns the geographic position for this cylinder.
   * @returns Geographic position.
   */
  get position(): Position {
    return this._position
  }

  /**
   * Updates the length for this cylinder.
   * @param length Length.
   */
  set length(length: number) {
    this._length = +length || 0
    this._delegate.cylinder.length = this._length
  }

  /**
   * Returns the length for this cylinder.
   * @returns Length.
   */
  get length(): number {
    return this._length
  }

  /**
   * Updates the top radius for this cylinder.
   * @param topRadius Top radius.
   */
  set topRadius(topRadius: number) {
    this._topRadius = +topRadius || 0
    this._delegate.cylinder.topRadius = this._topRadius
  }

  /**
   * Returns the top radius for this cylinder.
   * @returns Top radius.
   */
  get topRadius(): number {
    return this._topRadius
  }

  /**
   * Updates the bottom radius for this cylinder.
   * @param bottomRadius Bottom radius.
   */
  set bottomRadius(bottomRadius: number) {
    this._bottomRadius = +bottomRadius || 0
    this._delegate.cylinder.bottomRadius = this._bottomRadius
  }

  /**
   * Returns the bottom radius for this cylinder.
   * @returns Bottom radius.
   */
  get bottomRadius(): number {
    return this._bottomRadius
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
    this.length = this._length
    this.topRadius = this._topRadius
    this.bottomRadius = this._bottomRadius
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
  setStyle(
    style: import('cesium').CylinderGraphics.ConstructorOptions &
      Record<string, unknown>
  ): this {
    if (Object.keys(style).length === 0) {
      return this
    }

    delete style['length'] &&
      delete style['topRadius'] &&
      delete style['bottomRadius']

    Util.merge(this._style, style)
    Util.merge(this._delegate.cylinder, style)
    return this
  }
}

Overlay.registerType('cylinder')

export default Cylinder
