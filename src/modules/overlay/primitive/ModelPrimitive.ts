/**
 * @Author : Caven Chen
 */

import type Position from '../../position/Position'
import type { PositionLike, EventKey, EventCallback } from '../../../types'
import { Cesium } from '../../../libs'
import Overlay from '../Overlay'
import State from '../../state/State'
import Parse from '../../parse/Parse'
import { Transform } from '../../transform'
import { Util } from '../../utils'
import { ModelEvent } from '../../event'

/** Renders a model primitive overlay on a map layer. */
class ModelPrimitive extends Overlay<Promise<import('cesium').Model>> {
  /** Parsed WGS84 coordinates and orientation. */
  _position: Position

  /** URL of the glTF or GLB model. */
  _modelUrl: string

  /** Model event used by ModelPrimitive. */
  _modelEvent: ModelEvent

  /**
   * Initializes ModelPrimitive.
   * @param position Geographic position.
   * @param modelUrl Model url.
   */
  constructor(position: PositionLike, modelUrl: string) {
    super()
    this._position = Parse.parsePosition(position)
    this._modelUrl = modelUrl
    this._delegate = Cesium.Model.fromGltfAsync({ url: modelUrl })
    this._modelEvent = new ModelEvent(this._delegate)
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this model primitive.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('model_primitive')
  }

  /**
   * Updates the geographic position for this model primitive.
   * @param position Geographic position.
   */
  set position(position: PositionLike) {
    this._position = Parse.parsePosition(position)
    let origin = Transform.transformWGS84ToCartesian(this._position)
    this._delegate.then((model: import('cesium').Model) => {
      model.modelMatrix = Cesium.Transforms.headingPitchRollToFixedFrame(
        origin,
        new Cesium.HeadingPitchRoll(
          Cesium.Math.toRadians(this._position.heading),
          Cesium.Math.toRadians(this._position.pitch),
          Cesium.Math.toRadians(this._position.roll)
        )
      )
    })
  }

  /**
   * Returns the geographic position for this model primitive.
   * @returns Geographic position.
   */
  get position(): Position {
    return this._position
  }

  /**
   * Updates the model url for this model primitive.
   * @param modelUrl Model url.
   */
  set modelUrl(modelUrl: string) {
    this._modelUrl = modelUrl
    this._delegate = Cesium.Model.fromGltfAsync({
      url: modelUrl,
      ...this._style,
    })
    this.position = this._position
  }

  /**
   * Returns the model url for this model primitive.
   * @returns Model url.
   */
  get modelUrl(): string {
    return this._modelUrl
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
  setStyle(style: Record<string, any>): this {
    if (!style || Object.keys(style).length === 0) {
      return this
    }
    Util.merge(this._style, style)
    this._delegate.then((model: import('cesium').Model) => {
      Util.merge(model, style)
    })
    return this
  }

  /**
   * Registers a listener for the requested event type.
   * @param type Registered type identifier.
   * @param callback Callback to invoke.
   * @param context Receiver used when invoking the callback.
   * @returns This instance for chaining.
   */
  on(type: EventKey, callback: EventCallback, context?: unknown): this {
    this._overlayEvent.on(type, callback, context || this)
    this._modelEvent.on(type, callback, context || this)
    return this
  }

  /**
   * Unsubscribes a listener using its original callback and context.
   * @param type Registered type identifier.
   * @param callback Callback to invoke.
   * @param context Receiver used when invoking the callback.
   * @returns This instance for chaining.
   */
  off(type: EventKey, callback: EventCallback, context?: unknown): this {
    this._overlayEvent.off(type, callback, context || this)
    this._modelEvent.off(type, callback, context || this)
    return this
  }
}

Overlay.registerType('model_primitive')

export default ModelPrimitive
