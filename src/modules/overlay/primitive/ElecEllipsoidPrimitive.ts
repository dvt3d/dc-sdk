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

/** Renders a elec ellipsoid primitive overlay on a map layer. */
class ElecEllipsoidPrimitive extends Overlay {
  /** Parsed WGS84 coordinates and orientation. */
  _position: Position

  /** Radius used by ElecEllipsoidPrimitive. */
  _radius: { x: number; y: number; z: number }

  /**
   * Initializes ElecEllipsoidPrimitive with its Cesium Primitive instance.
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
    this._delegate = new Cesium.Primitive({
      geometryInstances: new Cesium.GeometryInstance({
        geometry: {},
      }),
    })
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this elec ellipsoid primitive.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('elec_ellipsoid_primitive')
  }

  /**
   * Updates the geographic position for this elec ellipsoid primitive.
   * @param position Geographic position.
   */
  set position(position: PositionLike) {
    this._position = Parse.parsePosition(position)
    this._delegate.geometryInstances.modelMatrix =
      Cesium.Transforms.eastNorthUpToFixedFrame(
        Transform.transformWGS84ToCartesian(this._position)
      )
  }

  /**
   * Returns the geographic position for this elec ellipsoid primitive.
   * @returns Geographic position.
   */
  get position(): Position {
    return this._position
  }

  /**
   * Updates the radius for this elec ellipsoid primitive.
   * @param radius Radius.
   */
  set radius(radius: { x: number; y: number; z: number }) {
    this._radius = radius
    this._delegate.geometryInstances.geometry = new Cesium.EllipsoidGeometry({
      radii: Cesium.Cartesian3.clone(
        this._radius as import('cesium').Cartesian3
      ),
      maximumCone: Cesium.Math.PI_OVER_TWO,
    })
  }

  /**
   * Returns the radius for this elec ellipsoid primitive.
   * @returns Radius.
   */
  get radius(): { x: number; y: number; z: number } {
    return this._radius
  }

  /**
   * Configures appearance for ElecEllipsoidPrimitive.
   */
  _setAppearance(): void {
    if (!this._style) {
      return
    }
    this._delegate.appearance = new Cesium.MaterialAppearance({
      material: Cesium.Material.fromType('EllipsoidElectric', {
        color: this._style?.color || Cesium.Color.GREEN,
        speed: this._style?.speed || 5,
      }),
    })
  }

  /**
   * Prepares the renderable geometry and appearance before the overlay enters its layer.
   */
  _mountedHook(): void {
    /**
     *  set the radius
     */
    this.radius = this._radius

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
  setStyle(style: Record<string, any> = {}): this {
    if (Object.keys(style).length === 0) {
      return this
    }
    Util.merge(this._style, style)
    this._setAppearance()
    return this
  }
}

Overlay.registerType('elec_ellipsoid_primitive')

export default ElecEllipsoidPrimitive
