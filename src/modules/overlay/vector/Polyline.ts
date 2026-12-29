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
import { center, distance } from '../../math'

/** Renders a polyline overlay on a map layer. */
class Polyline extends Overlay<import('cesium').Entity> {
  /** Geographic positions normalized to WGS84. */
  _positions: Position[]

  /**
   * Initializes Polyline with its Cesium Entity instance.
   * @param positions Ordered vertex positions.
   */
  constructor(positions: PositionsLike) {
    super()
    this._positions = Parse.parsePositions(positions)
    this._delegate = new Cesium.Entity({
      polyline: {
        positions: new Cesium.CallbackProperty(() => {
          return Transform.transformWGS84ArrayToCartesianArray(this._positions)
        }, false),
      },
    })
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this polyline.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('polyline')
  }

  /**
   * Updates the ordered vertex positions for this polyline.
   * @param positions Ordered vertex positions.
   */
  set positions(positions: PositionsLike) {
    this._positions = Parse.parsePositions(positions)
  }

  /**
   * Returns the ordered vertex positions for this polyline.
   * @returns Ordered vertex positions.
   */
  get positions(): Position[] {
    return this._positions
  }

  /**
   * Returns the geographic center for this polyline.
   * @returns Geographic center.
   */
  get center(): Position {
    return center(this._positions)
  }

  /**
   * Returns the distance for this polyline.
   * @returns Distance.
   */
  get distance(): string {
    return distance(this._positions)
  }

  /**
   * Prepares the renderable geometry and appearance before the overlay enters its layer.
   */
  _mountedHook(): void {
    /**
     *  initialize the Overlay parameter
     */
    this.positions = this._positions
  }

  /**
   * Configures the text and appearance of the attached label.
   * @param text Text displayed by the label.
   * @param textStyle Label graphics options.
   * @returns This instance for chaining.
   */
  setLabel(text: string, textStyle?: Record<string, any>): this {
    this._delegate.position = Transform.transformWGS84ToCartesian(this.center)
    this._delegate.label = {
      text: text,
      ...textStyle,
    }
    return this
  }

  /**
   * Applies rendering options to the current graphics.
   * @param style Rendering options.
   * @returns This instance for chaining.
   */
  setStyle(
    style: import('cesium').PolylineGraphics.ConstructorOptions &
      Record<string, unknown>
  ): this {
    if (!style || Object.keys(style).length === 0) {
      return this
    }
    delete style['positions']
    Util.merge(this._style, style)
    Util.merge(this._delegate.polyline, style)
    return this
  }

  /**
   * Creates an overlay from the supplied Cesium entity.
   * @param entity Source Cesium entity.
   * @returns The new Polyline instance.
   */
  static fromEntity(entity: C.Entity) {
    let polyline = undefined
    let now = Cesium.JulianDate.now()
    if (entity.polyline) {
      let positions = Transform.transformCartesianArrayToWGS84Array(
        entity.polyline!.positions!.getValue(now)
      )
      polyline = new Polyline(positions)
      polyline.attr = {
        ...entity?.properties?.getValue(now),
      }
    }
    return polyline
  }
}

Overlay.registerType('polyline')

export default Polyline
