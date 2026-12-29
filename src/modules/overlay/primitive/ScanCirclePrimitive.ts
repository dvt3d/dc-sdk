/**
 * @Author : Caven Chen
 */

import type Position from '../../position/Position'
import type { PositionLike } from '../../../types'
import { Cesium } from '../../../libs'
import Overlay from '../Overlay'
import State from '../../state/State'
import Parse from '../../parse/Parse'
import { Transform } from '../../transform'
import { Util } from '../../utils'

/** Renders a scan circle primitive overlay on a map layer. */
class ScanCirclePrimitive extends Overlay {
  /** Parsed WGS84 coordinates and orientation. */
  _position: Position

  /** Radius used by ScanCirclePrimitive. */
  _radius: number

  /**
   * Initializes ScanCirclePrimitive with its Cesium GroundPrimitive instance.
   * @param position Geographic position.
   * @param radius Radius.
   */
  constructor(position: PositionLike, radius: number) {
    super()
    this._position = Parse.parsePosition(position)
    this._radius = radius
    this._delegate = new Cesium.GroundPrimitive({
      geometryInstances: new Cesium.GeometryInstance({
        geometry: {},
      }),
    })
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this scan circle primitive.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('scan_circle_primitive')
  }

  /**
   * Updates the geographic position for this scan circle primitive.
   * @param position Geographic position.
   */
  set position(position: PositionLike) {
    this._position = Parse.parsePosition(position)
    this._delegate.geometryInstances.geometry = new Cesium.EllipseGeometry({
      center: Transform.transformWGS84ToCartesian(this._position),
      semiMajorAxis: this._radius,
      semiMinorAxis: this._radius,
    })
  }

  /**
   * Returns the geographic position for this scan circle primitive.
   * @returns Geographic position.
   */
  get position(): Position {
    return this._position
  }

  /**
   * Updates the radius for this scan circle primitive.
   * @param radius Radius.
   */
  set radius(radius: number) {
    this._radius = radius
    this._delegate.geometryInstances.geometry.semiMajorAxis = this._radius
    this._delegate.geometryInstances.geometry.semiMinorAxis = this._radius
  }

  /**
   * Returns the radius for this scan circle primitive.
   * @returns Radius.
   */
  get radius(): number {
    return this._radius
  }

  /**
   * Configures appearance for ScanCirclePrimitive.
   */
  _setAppearance(): void {
    if (!this._style) {
      return
    }
    this._delegate.appearance = new Cesium.MaterialAppearance({
      material: Cesium.Material.fromType('CircleScan', {
        color: this._style?.color || Cesium.Color.WHITE,
        speed: this._style?.speed || 10,
      }),
    })
  }

  /**
   * Prepares the renderable geometry and appearance before the overlay enters its layer.
   */
  _mountedHook(): void {
    /**
     *  set the position
     */
    this.position = this._position

    /**
     * set the appearance
     */
    !this._delegate.appearance && this._setAppearance()
  }

  /**
   * Applies rendering options to the current graphics.
   * @param style Rendering options.
   * @returns This instance for chaining.
   */
  setStyle(style: Record<string, any> = {}): this {
    if (Object.keys(style).length === 0) {
      return this
    }
    Util.merge(this._style, style)
    style.classificationType &&
      (this._delegate.classificationType = this._style.classificationType)
    this._setAppearance()
    return this
  }
}

Overlay.registerType('scan_circle_primitive')

export default ScanCirclePrimitive
