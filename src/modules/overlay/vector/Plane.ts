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

/** Renders a plane overlay on a map layer. */
class Plane extends Overlay<import('cesium').Entity> {
  /** Parsed WGS84 coordinates and orientation. */
  _position: Position

  /** Width used by Plane. */
  _width: number

  /** Height used by Plane. */
  _height: number

  /** Normal used by Plane. */
  _normal: any

  /** Distance used by Plane. */
  _distance: number

  /**
   * Initializes Plane with its Cesium Entity instance.
   * @param position Geographic position.
   * @param width Width.
   * @param height Height.
   * @param plane Plane.
   */
  constructor(
    position: PositionLike,
    width: number,
    height: number,
    plane: Record<string, any> = {}
  ) {
    super()
    this._position = Parse.parsePosition(position)
    this._width = +width || 100
    this._height = +height || 100
    if (plane.normal && typeof plane.normal === 'string') {
      let n = String(plane.normal).toLocaleUpperCase()
      plane.normal =
        n === 'X'
          ? Cesium.Cartesian3.UNIT_X
          : n === 'Y'
            ? Cesium.Cartesian3.UNIT_Y
            : Cesium.Cartesian3.UNIT_Z
    } else {
      plane.normal = Cesium.Cartesian3.UNIT_Z
    }
    this._normal = plane.normal
    this._distance = plane.distance || 0
    this._delegate = new Cesium.Entity({
      plane: {
        dimensions: new Cesium.Cartesian2(this._width, this._height),
        plane: new Cesium.Plane(this._normal, this._distance),
      },
    })
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this plane.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('plane')
  }

  /**
   * Updates the geographic position for this plane.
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
   * Returns the geographic position for this plane.
   * @returns Geographic position.
   */
  get position(): Position {
    return this._position
  }

  /**
   * Updates the width for this plane.
   * @param width Width.
   */
  set width(width: number) {
    const dimensions = this._delegate.plane.dimensions.getValue()
    this._width = +width || 0
    dimensions.x = this._width
  }

  /**
   * Returns the width for this plane.
   * @returns Width.
   */
  get width(): number {
    return this._width
  }

  /**
   * Updates the height for this plane.
   * @param height Height.
   */
  set height(height: number) {
    const dimensions = this._delegate.plane.dimensions.getValue()
    this._height = +height || 0
    dimensions.y = this._height
  }

  /**
   * Returns the height for this plane.
   * @returns Height.
   */
  get height(): number {
    return this._height
  }

  /**
   * Updates the distance for this plane.
   * @param distance Distance.
   */
  set distance(distance: number) {
    const plane = this._delegate.plane
    this._distance = distance
    plane.distance = distance
  }

  /**
   * Returns the distance for this plane.
   * @returns Distance.
   */
  get distance(): number {
    return this._distance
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
    this.distance = this._distance
  }

  /**
   * Applies rendering options to the current graphics.
   * @param style Rendering options.
   * @returns This instance for chaining.
   */
  setStyle(
    style: import('cesium').PlaneGraphics.ConstructorOptions &
      Record<string, unknown>
  ): this {
    if (Object.keys(style).length === 0) {
      return this
    }
    delete style.dimensions
    delete style.plane
    Util.merge(this._style, style)
    Util.merge(this._delegate.plane, style)
    return this
  }
}

Overlay.registerType('plane')

export default Plane
