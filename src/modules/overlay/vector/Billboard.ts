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

/** Renders a billboard overlay on a map layer. */
class Billboard extends Overlay<import('cesium').Entity> {
  /** Parsed WGS84 coordinates and orientation. */
  _position: Position

  /** Icon used by Billboard. */
  _icon: string | HTMLCanvasElement | HTMLImageElement

  /** Size used by Billboard. */
  _size: number[]

  /**
   * Initializes Billboard with its Cesium Entity instance.
   * @param position Geographic position.
   * @param icon Image source.
   */
  constructor(
    position: PositionLike,
    icon: string | HTMLCanvasElement | HTMLImageElement
  ) {
    super()
    this._delegate = new Cesium.Entity({ billboard: {} })
    this._position = Parse.parsePosition(position)
    this._icon = icon
    this._size = [32, 32]
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this billboard.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('billboard')
  }

  /**
   * Updates the geographic position for this billboard.
   * @param position Geographic position.
   */
  set position(position: PositionLike) {
    this._position = Parse.parsePosition(position)
    this._delegate.position = Transform.transformWGS84ToCartesian(
      this._position
    )
  }

  /**
   * Returns the geographic position for this billboard.
   * @returns Geographic position.
   */
  get position(): Position {
    return this._position
  }

  /**
   * Updates the image source for this billboard.
   * @param icon Image source.
   */
  set icon(icon: string | HTMLCanvasElement | HTMLImageElement) {
    this._icon = icon
    this._delegate.billboard.image = this._icon
  }

  /**
   * Returns the image source for this billboard.
   * @returns Image source.
   */
  get icon(): string | HTMLCanvasElement | HTMLImageElement {
    return this._icon
  }

  /**
   * Updates the display dimensions for this billboard.
   * @param size Width and height in pixels.
   */
  set size(size: number[]) {
    if (!Array.isArray(size)) {
      throw new Error('Billboard: the size invalid')
    }
    this._size = size
    this._delegate.billboard.width = this._size[0] || 32
    this._delegate.billboard.height = this._size[1] || 32
  }

  /**
   * Returns the display dimensions for this billboard.
   * @returns Width and height in pixels.
   */
  get size(): number[] {
    return this._size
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
    this.icon = this._icon
    this.size = this._size
  }

  /**
   * Applies rendering options to the current graphics.
   * @param style Rendering options.
   * @returns This instance for chaining.
   */
  setStyle(
    style: import('cesium').BillboardGraphics.ConstructorOptions &
      Record<string, unknown>
  ): this {
    if (!style || Object.keys(style).length === 0) {
      return this
    }
    delete style['image'] && delete style['width'] && delete style['height']
    Util.merge(this._style, style)
    Util.merge(this._delegate.billboard, style)
    return this
  }

  /**
   * Creates an overlay from the supplied Cesium entity.
   * @param entity Source Cesium entity.
   * @returns The new Billboard instance.
   */
  static fromEntity(entity: C.Entity) {
    let billboard = undefined
    let now = Cesium.JulianDate.now()
    let position = Transform.transformCartesianToWGS84(
      entity.position?.getValue(now)
    )
    if (entity.billboard) {
      billboard = new Billboard(
        position,
        entity.billboard!.image!.getValue(now)
      )
      billboard.attr = {
        ...entity?.properties?.getValue(now),
      }
    }
    return billboard
  }
}

Overlay.registerType('billboard')

export default Billboard
