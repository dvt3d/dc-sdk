/**
 * @Author : Caven Chen
 */

import type Position from '../../position/Position'
import type { PositionsLike } from '../../../types'
import { Cesium } from '../../../libs'
import Overlay from '../Overlay'
import State from '../../state/State'
import Parse from '../../parse/Parse'
import { Transform } from '../../transform'
import { Util } from '../../utils'

/** Renders a water primitive overlay on a map layer. */
class WaterPrimitive extends Overlay {
  /** Geographic positions normalized to WGS84. */
  _positions: Position[]

  /** Interior rings excluded from the polygon. */
  _holes: Position[][]

  /**
   * Initializes WaterPrimitive with its Cesium GroundPrimitive instance.
   * @param positions Ordered vertex positions.
   * @param holes Interior polygon rings.
   */
  constructor(positions: PositionsLike, holes: PositionsLike[] = []) {
    super()
    this._positions = Parse.parsePositions(positions)
    this._holes = holes.map((item) => Parse.parsePositions(item))
    this._delegate = new Cesium.GroundPrimitive({
      geometryInstances: new Cesium.GeometryInstance({
        geometry: {},
      }),
      asynchronous: true,
    })
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this water primitive.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('water_primitive')
  }

  /**
   * Updates the ordered vertex positions for this water primitive.
   * @param positions Ordered vertex positions.
   */
  set positions(positions: PositionsLike) {
    this._positions = Parse.parsePositions(positions)
    this._delegate.geometryInstances.geometry = new Cesium.PolygonGeometry({
      polygonHierarchy: new Cesium.PolygonHierarchy(
        Transform.transformWGS84ArrayToCartesianArray(this._positions),
        this._holes.map(
          (item: any) =>
            new Cesium.PolygonHierarchy(
              Transform.transformWGS84ArrayToCartesianArray(item)
            )
        )
      ),
      height: this._style?.height,
      extrudedHeight: this._style?.extrudedHeight,
      closeTop: this._style?.closeTop,
      closeBottom: this._style?.closeBottom,
      vertexFormat: Cesium.EllipsoidSurfaceAppearance.VERTEX_FORMAT,
    })
  }

  /**
   * Returns the ordered vertex positions for this water primitive.
   * @returns Ordered vertex positions.
   */
  get positions(): Position[] {
    return this._positions
  }

  /**
   * Configures appearance for WaterPrimitive.
   */
  _setAppearance(): void {
    if (!this._style) {
      return
    }
    this._delegate.appearance = new Cesium.EllipsoidSurfaceAppearance({
      material: Cesium.Material.fromType('Water', {
        baseWaterColor:
          this._style?.baseWaterColor || new Cesium.Color(0.2, 0.3, 0.6, 1.0),
        blendColor:
          this._style?.blendColor || new Cesium.Color(0.0, 1.0, 0.699, 1.0),
        specularMap: this._style?.specularMap || Cesium.Material.DefaultImageId,
        normalMap: this._style?.normalMap || Cesium.Material.DefaultImageId,
        frequency: this._style?.frequency || 1000.0,
        animationSpeed: this._style?.animationSpeed || 0.01,
        amplitude: this._style?.amplitude || 10,
        specularIntensity: this._style?.specularIntensity || 0.5,
      }),
    })
  }

  /**
   * Prepares the renderable geometry and appearance before the overlay enters its layer.
   */
  _mountedHook(): void {
    /**
     *  set the positions
     */
    this.positions = this._positions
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
  setStyle(style: Record<string, any>): this {
    if (Object.keys(style).length === 0) {
      return this
    }
    Util.merge(this._style, style)
    if (this._style?.classificationType) {
      this._delegate.classificationType = this._style.classificationType
    }
    this._setAppearance()
    return this
  }
}

Overlay.registerType('water_primitive')

export default WaterPrimitive
