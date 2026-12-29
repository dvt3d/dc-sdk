/**
 * @Author : Caven Chen
 */

import type Viewer from '../viewer/Viewer'
import { Util } from '../utils'
import State from '../state/State'
import { LayerGroupEventType, LayerGroupEvent } from '../event'
import Layer from './Layer'

/** LayerGroup manages layer group state and operations. */
class LayerGroup {
  /** Unique identifier assigned when the instance is created. */
  _id: string

  /** Layers indexed by application ID. */
  _cache: Record<string, Layer>

  /** Requested visibility, including while resources are loading. */
  _show: boolean

  /** Viewer that owns the current session. */
  _viewer!: Viewer

  /** Layer group event used by LayerGroup. */
  _layerGroupEvent: LayerGroupEvent

  /** Current lifecycle state. */
  _state: string | undefined

  /**
   * Initializes LayerGroup.
   * @param id Application identifier.
   */
  constructor(id?: string) {
    this._id = id || Util.uuid()
    this._cache = {}
    this._show = true
    this._layerGroupEvent = new LayerGroupEvent()
    this._layerGroupEvent.on(LayerGroupEventType.ADD, this._onAdd, this)
    this._layerGroupEvent.on(LayerGroupEventType.REMOVE, this._onRemove, this)
    this._state = State.INITIALIZED
  }

  /**
   * Returns the application identifier for this layer group.
   * @returns Application identifier.
   */
  get id(): string {
    return this._id
  }

  /**
   * Returns the registered type identifier for this layer group.
   * @returns Registered type identifier.
   */
  get type(): string {
    return Layer.getLayerType('layer_group')
  }

  /**
   * Updates the visibility flag for this layer group.
   * @param show Visibility flag.
   */
  set show(show: boolean) {
    this._show = show
    Object.keys(this._cache).forEach((key) => {
      this._cache[key].show = this._show
    })
  }

  /**
   * Returns the visibility flag for this layer group.
   * @returns Visibility flag.
   */
  get show(): boolean {
    return this._show
  }

  /**
   * Returns the layer group event for this layer group.
   * @returns Layer group event.
   */
  get layerGroupEvent(): LayerGroupEvent {
    return this._layerGroupEvent
  }

  /**
   * Returns the current lifecycle state for this layer group.
   * @returns Current lifecycle state.
   */
  get state(): string | undefined {
    return this._state
  }

  /**
   * Attaches the underlying objects to their parent and updates the lifecycle state.
   * @param viewer Owning viewer.
   */
  _onAdd(viewer: Viewer): void {
    this._viewer = viewer
    Object.keys(this._cache).forEach((key) => {
      this._viewer.addLayer(this._cache[key])
    })
    this._state = State.ADDED
  }

  /**
   * Detaches the underlying objects and updates the lifecycle state.
   */
  _onRemove(): void {
    Object.keys(this._cache).forEach((key) => {
      this._viewer && this._viewer.removeLayer(this._cache[key])
    })
    this._cache = {}
    this._state = State.REMOVED
  }

  /**
   * Adds a layer.
   * @param layer Target layer.
   * @returns This instance for chaining.
   */
  addLayer(layer: Layer): this {
    // eslint-disable-next-line no-prototype-builtins
    if (!Object(this._cache).hasOwnProperty(layer.id)) {
      this._cache[layer.id] = layer
      this._viewer && this._viewer.addLayer(layer)
    }
    return this
  }

  /**
   * Removes a layer.
   * @param layer Target layer.
   * @returns This instance for chaining.
   */
  removeLayer(layer: Layer): this {
    // eslint-disable-next-line no-prototype-builtins
    if (Object(this._cache).hasOwnProperty(layer.id)) {
      this._viewer && this._viewer.removeLayer(layer)
      delete this._cache[layer.id]
    }
    return this
  }

  /**
   * Finds the first layer with the requested application identifier.
   * @param id Application identifier.
   * @returns The matching layer, or undefined if the identifier is absent.
   */
  getLayer(id: string) {
    return this._cache[id] || undefined
  }

  /**
   * Collects the layers currently registered with the viewer.
   * @returns A snapshot of the layers in this group.
   */
  getLayers() {
    const result: Layer[] = []
    Object.keys(this._cache).forEach((key) => {
      result.push(this._cache[key])
    })
    return result
  }

  /**
   * Attaches the layer group on the supplied parent.
   * @param viewer Owning viewer.
   * @returns This instance for chaining.
   */
  addTo(viewer: Viewer): this {
    if (viewer && viewer.addLayerGroup) {
      viewer.addLayerGroup(this)
    }
    return this
  }

  /**
   * Removes the layer group.
   * @returns This instance for chaining.
   */
  remove(): this {
    this._viewer && this._viewer.removeLayerGroup(this)
    return this
  }
}

Layer.registerType('layer_group')

export default LayerGroup
