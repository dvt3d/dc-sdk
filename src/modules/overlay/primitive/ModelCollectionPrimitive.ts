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

/** Renders a model collection primitive overlay on a map layer. */
class ModelCollectionPrimitive extends Overlay<
  import('cesium').PrimitiveCollection
> {
  /** Geographic positions normalized to WGS84. */
  _positions: Position[]

  /** URL of the glTF or GLB model. */
  _modelUrl: string

  /** Attrs used by ModelCollectionPrimitive. */
  _attrs: Record<string, unknown>[]

  /** Resolves once all models in this collection have loaded. */
  _readyPromise?: Promise<import('cesium').PrimitiveCollection>

  /** Loaded models indexed by the original input position. */
  _instances: import('cesium').Model[] = []

  /**
   * Initializes ModelCollectionPrimitive.
   * @param positions Ordered vertex positions.
   * @param modelUrl Model url.
   */
  constructor(positions: PositionsLike, modelUrl: string) {
    super()
    this._positions = Parse.parsePositions(positions)
    this._modelUrl = modelUrl
    this._attrs = []
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this model collection primitive.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('model_collection_primitive')
  }

  /**
   * Resolves when all models have been added to the current collection.
   * @returns Ready promise.
   */
  get readyPromise():
    Promise<import('cesium').PrimitiveCollection> | undefined {
    return this._readyPromise
  }

  /**
   * Updates the attrs for this model collection primitive.
   * @param attrs Attrs.
   */
  set attrs(attrs: Record<string, unknown>[]) {
    this._attrs = attrs
  }

  /**
   * Returns the attrs for this model collection primitive.
   * @returns Attrs.
   */
  get attrs(): Record<string, unknown>[] {
    return this._attrs
  }

  /**
   * Updates the ordered vertex positions for this model collection primitive.
   * @param positions Ordered vertex positions.
   */
  set positions(positions: PositionsLike) {
    this._positions = Parse.parsePositions(positions)
    if (this._layer) {
      this._layer.delegate.remove(this._delegate)
      this._resetDelegate()
      this._layer.delegate.add(this._delegate)
    }
  }

  /**
   * Updates the model url for this model collection primitive.
   * @param modelUrl Model url.
   */
  set modelUrl(modelUrl: string) {
    this._modelUrl = modelUrl
    if (this._layer) {
      this._layer.delegate.remove(this._delegate)
      this._resetDelegate()
      this._layer.delegate.add(this._delegate)
    }
  }

  /**
   * Returns the model url for this model collection primitive.
   * @returns Model url.
   */
  get modelUrl(): string {
    return this._modelUrl
  }

  /**
   * Loads one model per position and preserves input order for instance lookups.
   */
  _resetDelegate(): void {
    const collection = new Cesium.PrimitiveCollection({ show: this._show })
    const instances: import('cesium').Model[] = []
    this._delegate = collection
    this._instances = instances
    const loads = this._positions.map(async (item: Position, index: number) => {
      const origin = Transform.transformWGS84ToCartesian(item)
      const rotation = new Cesium.HeadingPitchRoll(
        Cesium.Math.toRadians(item.heading),
        Cesium.Math.toRadians(item.pitch),
        Cesium.Math.toRadians(item.roll)
      )
      const modelMatrix = Cesium.Transforms.headingPitchRollToFixedFrame(
        origin,
        rotation
      )
      const model = await Cesium.Model.fromGltfAsync({
        ...this._style,
        url: this._modelUrl,
        modelMatrix,
        id: {
          layerId: this._layer?.layerId,
          overlayId: this._id,
          instanceId: index,
        },
      })
      // A style or position change may have replaced this collection during loading.
      if (collection.isDestroyed() || collection !== this._delegate) {
        model.destroy()
        return
      }
      instances[index] = model
      collection.add(model)
    })
    this._readyPromise = Promise.all(loads).then(() => collection)
    this._delegate.layerId = this._layer?.layerId
    this._delegate.overlayId = this._id
  }

  /**
   * Prepares the renderable geometry and appearance before the overlay enters its layer.
   */
  _mountedHook(): void {
    this._resetDelegate()
  }

  /**
   * Looks up a loaded model by its input position index.
   * @param instanceId Zero-based position index.
   * @returns The loaded model, or undefined while loading or out of range.
   */
  getModelInstance(instanceId: number): import('cesium').Model | undefined {
    return this._instances?.[instanceId]
  }

  /**
   * Looks up the attributes assigned to an input position.
   * @param instanceId Zero-based position index.
   * @returns Attributes for the position, or an empty object if none were supplied.
   */
  getAttrByInstanceId(instanceId: number) {
    return this._attrs[instanceId] || {}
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
    const { instances: _instances, url: _url, ...graphics } = style
    Util.merge(this._style, graphics)
    if (this._layer) {
      this._layer.delegate.remove(this._delegate)
      this._resetDelegate()
      this._layer.delegate.add(this._delegate)
    }
    return this
  }
}

Overlay.registerType('model_collection_primitive')

export default ModelCollectionPrimitive
