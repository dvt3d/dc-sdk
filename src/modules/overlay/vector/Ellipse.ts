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

/** Renders a ellipse overlay on a map layer. */
class Ellipse extends Overlay<import('cesium').Entity> {
  /** Parsed WGS84 coordinates and orientation. */
  _position: Position

  /** Semi major axis used by Ellipse. */
  _semiMajorAxis: number

  /** Semi minor axis used by Ellipse. */
  _semiMinorAxis: number

  /**
   * Initializes Ellipse with its Cesium Entity instance.
   * @param position Geographic position.
   * @param semiMajorAxis Semi major axis.
   * @param semiMinorAxis Semi minor axis.
   */
  constructor(
    position: PositionLike,
    semiMajorAxis: number,
    semiMinorAxis: number
  ) {
    super()
    this._position = Parse.parsePosition(position)
    this._semiMajorAxis = +semiMajorAxis || 0
    this._semiMinorAxis = +semiMinorAxis || 0
    this._delegate = new Cesium.Entity({ ellipse: {} })
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this ellipse.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('ellipse')
  }

  /**
   * Updates the geographic position for this ellipse.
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
   * Returns the geographic position for this ellipse.
   * @returns Geographic position.
   */
  get position(): Position {
    return this._position
  }

  /**
   * Updates the semi major axis for this ellipse.
   * @param semiMajorAxis Semi major axis.
   */
  set semiMajorAxis(semiMajorAxis: number) {
    this._semiMajorAxis = +semiMajorAxis || 0
    this._delegate.ellipse.semiMajorAxis = this._semiMajorAxis
  }

  /**
   * Returns the semi major axis for this ellipse.
   * @returns Semi major axis.
   */
  get semiMajorAxis(): number {
    return this._semiMajorAxis
  }

  /**
   * Updates the semi minor axis for this ellipse.
   * @param semiMinorAxis Semi minor axis.
   */
  set semiMinorAxis(semiMinorAxis: number) {
    this._semiMinorAxis = +semiMinorAxis || 0
    this._delegate.ellipse.semiMinorAxis = this._semiMinorAxis
  }

  /**
   * Returns the semi minor axis for this ellipse.
   * @returns Semi minor axis.
   */
  get semiMinorAxis(): number {
    return this._semiMinorAxis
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
    this.semiMajorAxis = this._semiMajorAxis
    this.semiMinorAxis = this._semiMinorAxis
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
    if (Object.keys(style).length === 0) {
      return this
    }
    delete style['semiMajorAxis'] && delete style['semiMinorAxis']
    Util.merge(this._style, style)
    Util.merge(this._delegate.ellipse, style)
    return this
  }
}

Overlay.registerType('ellipse')

export default Ellipse
