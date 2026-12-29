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

const DEF_STYLE = {
  minRadius: 10,
  minHeight: 30,
  color: Cesium.Color.RED,
  slices: 128,
  speed: 10,
}

/** Renders a diffuse wall primitive overlay on a map layer. */
class DiffuseWallPrimitive extends Overlay {
  /** Geographic center of the geometry. */
  _center: Position

  /** Height used by DiffuseWallPrimitive. */
  _height: number

  /** Radius used by DiffuseWallPrimitive. */
  _radius: number

  /** Current height used by DiffuseWallPrimitive. */
  _currentHeight: any

  /** Current radius used by DiffuseWallPrimitive. */
  _currentRadius: number

  /**
   * Initializes DiffuseWallPrimitive.
   * @param center Geographic center.
   * @param radius Radius.
   * @param height Height.
   */
  constructor(center: PositionLike, radius: number, height: number) {
    super()
    this._center = Parse.parsePosition(center)
    this._delegate = undefined
    this._height = height
    this._radius = radius
    this._currentHeight = height || 0
    this._currentRadius = 10
    this._style = { ...DEF_STYLE }
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this diffuse wall primitive.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('diffuse_wall_primitive')
  }

  /**
   * Updates the geographic center for this diffuse wall primitive.
   * @param position Geographic position.
   */
  set center(position: PositionLike) {
    this._center = Parse.parsePosition(position)
  }

  /**
   * Returns the geographic center for this diffuse wall primitive.
   * @returns Geographic center.
   */
  get center(): Position {
    return this._center
  }

  /**
   * Updates the radius for this diffuse wall primitive.
   * @param radius Radius.
   */
  set radius(radius: number) {
    this._radius = radius
  }

  /**
   * Returns the radius for this diffuse wall primitive.
   * @returns Radius.
   */
  get radius(): number {
    return this._radius
  }

  /**
   * Updates the height for this diffuse wall primitive.
   * @param height Height.
   */
  set height(height: number) {
    this._height = height
  }

  /**
   * Returns the height for this diffuse wall primitive.
   * @returns Height.
   */
  get height(): number {
    return this._height
  }

  /**
   * Retrieves positions for DiffuseWallPrimitive.
   * @returns Pnts.
   */
  _getPositions() {
    let pnts = []
    let modelMatrix = Cesium.Transforms.eastNorthUpToFixedFrame(
      Transform.transformWGS84ToCartesian(this._center)
    )
    for (let i = 0; i < this._style.slices; i++) {
      let angle = (i / this._style.slices) * Cesium.Math.TWO_PI
      let x = Math.cos(angle)
      let y = Math.sin(angle)
      let point = new Cesium.Cartesian3(
        x * this._currentRadius,
        y * this._currentRadius,
        0.0
      )
      pnts.push(
        Cesium.Matrix4.multiplyByPoint(
          modelMatrix,
          point,
          new Cesium.Cartesian3()
        )
      )
    }
    pnts.push(pnts[0])
    return pnts
  }

  /**
   * Retrieves heights for DiffuseWallPrimitive.
   * @param length Length.
   * @param height Height.
   * @returns Heights.
   */
  _getHeights(length: number, height: number): number[] {
    let heights = []
    for (let i = 0; i < length; i++) {
      heights.push(height)
    }
    return heights
  }

  /**
   * Updates the diffuse wall primitive.
   * @param frameState Frame state.
   * @returns False when processing stops early, otherwise undefined.
   */
  update(frameState: any) {
    this._delegate = this._delegate && this._delegate.destroy()
    this._currentRadius += this._radius / this._style.speed / 20
    this._currentHeight -= this._height / this._style.speed / 20
    if (
      this._currentRadius > this._radius ||
      this._currentHeight < this._style.minHeight
    ) {
      this._currentRadius = this._style.minRadius
      this._currentHeight = this._height
    }
    if (!this._style.slices || this._style.slices < 3) {
      return false
    }
    let positions = this._getPositions()
    if (!positions || !positions.length) {
      return false
    }
    let geometry = new Cesium.WallGeometry({
      positions: positions,
      minimumHeights: this._getHeights(positions.length, 0),
      maximumHeights: this._getHeights(positions.length, this._currentHeight),
    })

    this._delegate = new Cesium.Primitive({
      geometryInstances: new Cesium.GeometryInstance({
        geometry,
      }),
      appearance: new Cesium.MaterialAppearance({
        material: Cesium.Material.fromType('WallDiffuse', {
          color: this._style?.color,
        }),
        flat: true,
      }),
      asynchronous: false,
    })
    this._delegate.update(frameState)
  }

  /**
   * Applies rendering options to the current graphics.
   * @param style Rendering options.
   * @returns This instance for chaining.
   */
  setStyle(style: Record<string, any>): this {
    if (!style || Object.keys(style).length === 0) {
      return this
    }
    Util.merge(this._style, style)
    return this
  }

  /**
   * Releases resources owned by this instance.
   */
  destroy(): void {
    return Cesium.destroyObject(this)
  }
}

Overlay.registerType('diffuse_wall_primitive')

export default DiffuseWallPrimitive
