/**
 * @Author : Caven Chen
 */

import type Position from '../../position/Position'
import type * as C from 'cesium'
import type { PositionsLike } from '../../../types'
import { Cesium } from '../../../libs'
import State from '../../state/State'
import Parse from '../../parse/Parse'
import { Util } from '../../utils'
import { Transform } from '../../transform'
import Overlay from '../Overlay'

/** Renders a wall overlay on a map layer. */
class Wall extends Overlay<import('cesium').Entity> {
  /** Geographic positions normalized to WGS84. */
  _positions: Position[]

  /**
   * Initializes Wall with its Cesium Entity instance.
   * @param positions Ordered vertex positions.
   */
  constructor(positions: PositionsLike) {
    super()
    this._positions = Parse.parsePositions(positions)
    this._delegate = new Cesium.Entity({ wall: {} })
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this wall.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('wall')
  }

  /**
   * Updates the ordered vertex positions for this wall.
   * @param positions Ordered vertex positions.
   */
  set positions(positions: PositionsLike) {
    this._positions = Parse.parsePositions(positions)
    this._delegate.wall.positions =
      Transform.transformWGS84ArrayToCartesianArray(this._positions)
  }

  /**
   * Returns the ordered vertex positions for this wall.
   * @returns Ordered vertex positions.
   */
  get positions(): Position[] {
    return this._positions
  }

  /**
   * Prepares the renderable geometry and appearance before the overlay enters its layer.
   */
  _mountedHook(): void {
    /**
     * set the location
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
    return this
  }

  /**
   * Applies rendering options to the current graphics.
   * @param style Rendering options.
   * @returns This instance for chaining.
   */
  setStyle(
    style: import('cesium').WallGraphics.ConstructorOptions &
      Record<string, unknown>
  ): this {
    if (Object.keys(style).length === 0) {
      return this
    }
    delete style['positions']
    Util.merge(this._style, style)
    Util.merge(this._delegate.wall, style)
    return this
  }

  /**
   * Creates an overlay from the supplied Cesium entity.
   * @param entity Source Cesium entity.
   * @returns The new Wall instance.
   */
  static fromEntity(entity: C.Entity) {
    let wall = undefined
    let now = Cesium.JulianDate.now()
    if (entity.polyline) {
      let positions = Transform.transformCartesianArrayToWGS84Array(
        entity.polyline!.positions!.getValue(now)
      )
      wall = new Wall(positions)
      wall.attr = {
        ...entity?.properties?.getValue(now),
      }
    }
    return wall
  }
}

Overlay.registerType('wall')

export default Wall
