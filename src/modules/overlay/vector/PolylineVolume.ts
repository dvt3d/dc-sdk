/**
 * @Author : Caven Chen
 */

import type Position from '../../position/Position'
import type * as C from 'cesium'
import type { PositionsLike } from '../../../types'
import { Cesium } from '../../../libs'
import Overlay from '../Overlay'
import State from '../../state/State'
import Parse from '../../parse/Parse'
import { Util } from '../../utils'
import { Transform } from '../../transform'

/** Renders a polyline volume overlay on a map layer. */
class PolylineVolume extends Overlay<import('cesium').Entity> {
  /** Geographic positions normalized to WGS84. */
  _positions: Position[]

  /** Shape used by PolylineVolume. */
  _shape: import('cesium').Cartesian2[]

  /**
   * Initializes PolylineVolume with its Cesium Entity instance.
   * @param positions Ordered vertex positions.
   * @param shape Shape.
   */
  constructor(positions: PositionsLike, shape: import('cesium').Cartesian2[]) {
    super()
    this._positions = Parse.parsePositions(positions)
    this._shape = shape || []
    this._delegate = new Cesium.Entity({ polylineVolume: {} })
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this polyline volume.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('polyline_volume')
  }

  /**
   * Updates the ordered vertex positions for this polyline volume.
   * @param positions Ordered vertex positions.
   */
  set positions(positions: PositionsLike) {
    this._positions = Parse.parsePositions(positions)
    this._delegate.polylineVolume.positions =
      Transform.transformWGS84ArrayToCartesianArray(this._positions)
  }

  /**
   * Returns the ordered vertex positions for this polyline volume.
   * @returns Ordered vertex positions.
   */
  get positions(): Position[] {
    return this._positions
  }

  /**
   * Updates the shape for this polyline volume.
   * @param shape Shape.
   */
  set shape(shape: import('cesium').Cartesian2[]) {
    this._shape = shape || []
    this._delegate.polylineVolume.shape = this._shape
  }

  /**
   * Returns the shape for this polyline volume.
   * @returns Shape.
   */
  get shape(): C.Cartesian2[] {
    return this._shape
  }

  /**
   * Prepares the renderable geometry and appearance before the overlay enters its layer.
   */
  _mountedHook(): void {
    /**
     * set the location
     */
    this.positions = this._positions

    /**
     *  initialize the Overlay parameter
     */
    this.shape = this._shape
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
    style: import('cesium').PolylineVolumeGraphics.ConstructorOptions &
      Record<string, unknown>
  ): this {
    if (Object.keys(style).length === 0) {
      return this
    }
    delete style['positions'] && delete style['shape']
    Util.merge(this._style, style)
    Util.merge(this._delegate.polylineVolume, style)
    return this
  }

  /**
   * Creates an overlay from the supplied Cesium entity.
   * @param entity Source Cesium entity.
   * @param shape Shape.
   * @returns The new PolylineVolume instance.
   */
  static fromEntity(entity: C.Entity, shape: import('cesium').Cartesian2[]) {
    let polylineVolume = undefined
    let now = Cesium.JulianDate.now()
    if (entity.polyline) {
      let positions = Transform.transformCartesianArrayToWGS84Array(
        entity.polyline!.positions!.getValue(now)
      )
      polylineVolume = new PolylineVolume(positions, shape)
      polylineVolume.attr = {
        ...entity?.properties?.getValue(now),
      }
    }
    return polylineVolume
  }
}

Overlay.registerType('polyline_volume')

export default PolylineVolume
