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

/** Renders a box overlay on a map layer. */
class Box extends Overlay<import('cesium').Entity> {
  /** Parsed WGS84 coordinates and orientation. */
  _position: Position

  /** Length used by Box. */
  _length: number

  /** Width used by Box. */
  _width: number

  /** Height used by Box. */
  _height: number

  /**
   * Initializes Box with its Cesium Entity instance.
   * @param position Geographic position.
   * @param length Length.
   * @param width Width.
   * @param height Height.
   */
  constructor(
    position: PositionLike,
    length: number,
    width: number,
    height: number
  ) {
    super()
    this._position = Parse.parsePosition(position)
    this._length = length
    this._width = width
    this._height = height
    this._delegate = new Cesium.Entity({
      box: {
        dimensions: new Cesium.Cartesian3(
          +this._length,
          +this._width,
          +this._height
        ),
      },
    })
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this box.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('box')
  }

  /**
   * Updates the geographic position for this box.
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
   * Returns the geographic position for this box.
   * @returns Geographic position.
   */
  get position(): Position {
    return this._position
  }

  /**
   * Updates the length for this box.
   * @param length Length.
   */
  set length(length: number) {
    const dimensions = this._delegate.box.dimensions.getValue()
    this._length = length || 0
    dimensions.x = +this._length
    this._delegate.box.dimensions.setValue(dimensions)
  }

  /**
   * Returns the length for this box.
   * @returns Length.
   */
  get length(): number {
    return this._length
  }

  /**
   * Updates the width for this box.
   * @param width Width.
   */
  set width(width: number) {
    const dimensions = this._delegate.box.dimensions.getValue()
    this._width = width || 0
    dimensions.y = +this._width
    this._delegate.box.dimensions.setValue(dimensions)
  }

  /**
   * Returns the width for this box.
   * @returns Width.
   */
  get width(): number {
    return this._width
  }

  /**
   * Updates the height for this box.
   * @param height Height.
   */
  set height(height: number) {
    const dimensions = this._delegate.box.dimensions.getValue()
    this._height = height || 0
    dimensions.z = +this._height
    this._delegate.box.dimensions.setValue(dimensions)
  }

  /**
   * Returns the height for this box.
   * @returns Height.
   */
  get height(): number {
    return this._height
  }

  /**
   * Prepares the renderable geometry and appearance before the overlay enters its layer.
   */
  _mountedHook(): void {
    /**
     * set the location
     */
    this.position = this._position
  }

  /**
   * Applies rendering options to the current graphics.
   * @param style Rendering options.
   * @returns This instance for chaining.
   */
  setStyle(
    style: import('cesium').BoxGraphics.ConstructorOptions &
      Record<string, unknown>
  ): this {
    if (Object.keys(style).length === 0) {
      return this
    }
    delete style['length'] && delete style['width'] && delete style['height']
    Util.merge(this._style, style)
    Util.merge(this._delegate.box, style)
    return this
  }
}

Overlay.registerType('box')

export default Box
