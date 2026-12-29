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

/** Renders a video primitive overlay on a map layer. */
class VideoPrimitive extends Overlay {
  /** Geographic positions normalized to WGS84. */
  _positions: Position[]

  /** Video used by VideoPrimitive. */
  _video: HTMLVideoElement

  /**
   * Initializes VideoPrimitive with its Cesium GroundPrimitive instance.
   * @param positions Ordered vertex positions.
   * @param video Video.
   */
  constructor(positions: PositionsLike, video: HTMLVideoElement) {
    super()
    this._positions = Parse.parsePositions(positions)
    this._delegate = new Cesium.GroundPrimitive({
      geometryInstances: new Cesium.GeometryInstance({
        geometry: {},
      }),
    })
    this._video = video
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this video primitive.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('video_primitive')
  }

  /**
   * Updates the ordered vertex positions for this video primitive.
   * @param positions Ordered vertex positions.
   */
  set positions(positions: PositionsLike) {
    this._positions = Parse.parsePositions(positions)
    this._delegate.geometryInstances.geometry =
      Cesium.PolygonGeometry.fromPositions({
        positions: Transform.transformWGS84ArrayToCartesianArray(
          this._positions
        ),
        height: this._style?.height,
        extrudedHeight: this._style?.extrudedHeight,
        closeTop: this._style?.closeTop,
        closeBottom: this._style?.closeBottom,
        vertexFormat: Cesium.EllipsoidSurfaceAppearance.VERTEX_FORMAT,
      })
  }

  /**
   * Returns the ordered vertex positions for this video primitive.
   * @returns Ordered vertex positions.
   */
  get positions(): Position[] {
    return this._positions
  }

  /**
   * Updates the video for this video primitive.
   * @param video Video.
   */
  set video(video: HTMLVideoElement) {
    this._video = video
    this._setAppearance()
  }

  /**
   * Returns the video for this video primitive.
   * @returns Video.
   */
  get video(): HTMLVideoElement {
    return this._video
  }

  /**
   * Configures appearance for VideoPrimitive.
   */
  _setAppearance(): void {
    this._delegate.appearance = new Cesium.EllipsoidSurfaceAppearance({
      material: Cesium.Material.fromType('Image', {
        image: this._video,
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
     * initialize the Overlay parameter
     */
    this.video = this._video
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
    return this
  }
}

Overlay.registerType('video_primitive')

export default VideoPrimitive
