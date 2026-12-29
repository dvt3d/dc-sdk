/**
 * @Author : Caven Chen
 */

import type Position from '../../position/Position'
import type * as C from 'cesium'
import type { PositionLike } from '../../../types'
import { Cesium } from '../../../libs'
import Overlay from '../Overlay'
import State from '../../state/State'
import Parse from '../../parse/Parse'
import { Util } from '../../utils'
import { Transform } from '../../transform'

const DEF_STYLE = {
  pixelSize: 8,
  outlineColor: Cesium.Color.BLUE,
  outlineWidth: 2,
}

/**
 * Displays a point using a Cesium entity.
 */
class Point extends Overlay<import('cesium').Entity> {
  /** Parsed WGS84 coordinates and orientation. */
  _position: Position

  /**
   * Creates a point and stores its location until it is mounted.
   * @param position A location accepted by Parse.parsePosition.
   */
  constructor(position: PositionLike) {
    super()
    this._delegate = new Cesium.Entity({ point: {} })
    this._position = Parse.parsePosition(position)
    this._state = State.INITIALIZED
  }

  /**
   * Identifies this overlay in the overlay type registry.
   * @returns The registered point type.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('point')
  }

  /**
   * Moves the entity to the Cartesian equivalent of the supplied location.
   * @param position A location accepted by Parse.parsePosition.
   */
  set position(position: PositionLike) {
    this._position = Parse.parsePosition(position)
    this._delegate.position = Transform.transformWGS84ToCartesian(
      this._position
    )
  }

  /**
   * Provides the stored geographic location of the point.
   * @returns The parsed position in WGS84 coordinates.
   */
  get position(): Position {
    return this._position
  }

  /**
   * Applies the stored position and style before the entity joins the layer.
   */
  _mountedHook(): void {
    this.position = this._position

    Util.merge(this._delegate.point, DEF_STYLE, this._style)
  }

  /**
   * Applies point graphics without moving the entity.
   * @param style Graphics options. The position field is ignored.
   * @returns {Point} This point for chaining.
   */
  setStyle(
    style: import('cesium').PointGraphics.ConstructorOptions & {
      position?: PositionLike
    }
  ): this {
    if (!style || Object.keys(style).length === 0) {
      return this
    }
    const { position: _position, ...graphics } = style
    Util.merge(this._style, graphics)
    Util.merge(this._delegate.point, DEF_STYLE, this._style)
    return this
  }

  /**
   * Samples the entity's position and properties at the current time.
   * @param {Cesium.Entity} entity An entity with a position at the sample time.
   * @returns {Point} A new point with the sampled properties as attributes.
   */
  static fromEntity(entity: C.Entity) {
    let point = undefined
    let now = Cesium.JulianDate.now()
    let position = Transform.transformCartesianToWGS84(
      entity.position?.getValue(now)
    )
    point = new Point(position)
    point.attr = {
      ...entity?.properties?.getValue(now),
    }
    return point
  }
}

Overlay.registerType('point')

export default Point
