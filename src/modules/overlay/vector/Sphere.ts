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

/** Renders a sphere overlay on a map layer. */
class Sphere extends Overlay<import('cesium').Entity> {
  /** Parsed WGS84 coordinates and orientation. */
  _position: Position

  /** Radius used by Sphere. */
  _radius: { x: number; y: number; z: number }

  /**
   * Initializes Sphere with its Cesium Entity instance.
   * @param position Geographic position.
   * @param radius Radius.
   */
  constructor(
    position: PositionLike,
    radius: { x: number; y: number; z: number }
  ) {
    super()
    this._position = Parse.parsePosition(position)
    this._radius = radius || { x: 10, y: 10, z: 10 }
    this._delegate = new Cesium.Entity({ ellipsoid: {} })
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this sphere.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('sphere')
  }

  /**
   * Updates the geographic position for this sphere.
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
   * Returns the geographic position for this sphere.
   * @returns Geographic position.
   */
  get position(): Position {
    return this._position
  }

  /**
   * Updates the radius for this sphere.
   * @param radius Radius.
   */
  set radius(radius: { x: number; y: number; z: number }) {
    this._radius = radius || { x: 10, y: 10, z: 10 }
    this._delegate.ellipsoid.radii = this._radius
  }

  /**
   * Returns the radius for this sphere.
   * @returns Radius.
   */
  get radius(): { x: number; y: number; z: number } {
    return this._radius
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
    this.radius = this._radius
  }

  /**
   * Applies rendering options to the current graphics.
   * @param style Rendering options.
   * @returns This instance for chaining.
   */
  setStyle(
    style: import('cesium').EllipsoidGraphics.ConstructorOptions &
      Record<string, unknown>
  ): this {
    if (Object.keys(style).length === 0) {
      return this
    }
    delete style['radius']
    Util.merge(this._style, style)
    Util.merge(this._delegate.ellipsoid, style)
    return this
  }
}

Overlay.registerType('ellipsoid')

export default Sphere
