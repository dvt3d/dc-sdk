/**
 * @Author : Caven Chen
 */

import type Viewer from '../viewer/Viewer'
import type Overlay from '../overlay/Overlay'
import type { EventKey, EventCallback } from '../../types'
import { Cesium } from '../../libs'
import { Util } from '../utils'
import State from '../state/State'
import { LayerEventType, OverlayEventType, LayerEvent } from '../event'
import LayerType from './LayerType'

/** Manages a group of overlays attached to the same viewer. */
class Layer<TDelegate = any> {
  /** Unique identifier assigned when the instance is created. */
  _id: string

  /** Application-defined identifier used for lookups. */
  _bid: string

  /** Cesium collection or data source managed by this layer. */
  _delegate: any

  /** Viewer that owns the current session. */
  _viewer!: Viewer

  /** Current lifecycle state. */
  _state: string | undefined

  /** Requested visibility, including while resources are loading. */
  _show: boolean

  /** Whether primitives use the ground collection. */
  _isGround: boolean

  /** Overlays indexed by their internal IDs. */
  _cache: Record<string, Overlay>

  /** Application data associated with this instance. */
  _attr: Record<string, any>

  /** Dispatches layer lifecycle events. */
  _layerEvent: LayerEvent

  /**
   * Initializes Layer.
   * @param id Application identifier.
   */
  constructor(id?: string) {
    this._id = Util.uuid()
    this._bid = id || Util.uuid()
    this._delegate = undefined
    this._state = undefined
    this._show = true
    this._isGround = false
    this._cache = Object.create(null)
    this._attr = {}
    this._layerEvent = new LayerEvent()
    this._layerEvent.on(LayerEventType.ADD, this._onAdd, this)
    this._layerEvent.on(LayerEventType.REMOVE, this._onRemove, this)
  }

  /**
   * Returns the internal layer identifier for this layer.
   * @returns Internal layer identifier.
   */
  get layerId(): string {
    return this._id
  }

  /**
   * Returns the application identifier for this layer.
   * @returns Application identifier.
   */
  get id(): string {
    return this._bid
  }

  /** Returns the registered layer category used by the viewer cache.
   * @returns The identifier used to group layers in the viewer.
   */
  get type(): string {
    return ''
  }

  /**
   * Returns the underlying Cesium object for this layer.
   * @returns Underlying Cesium object.
   */
  get delegate(): TDelegate {
    return this._delegate
  }

  /**
   * Updates the visibility flag for this layer.
   * @param show Visibility flag.
   */
  set show(show: boolean) {
    this._show = show
    this._delegate && (this._delegate.show = this._show)
  }

  /**
   * Returns the visibility flag for this layer.
   * @returns Visibility flag.
   */
  get show(): boolean {
    return this._show
  }

  /**
   * Returns the layer event dispatcher for this layer.
   * @returns Layer event dispatcher.
   */
  get layerEvent(): LayerEvent {
    return this._layerEvent
  }

  /**
   * Updates the application-defined attributes for this layer.
   * @param attr Application-defined attributes.
   */
  set attr(attr: Record<string, any>) {
    this._attr = attr
  }

  /**
   * Returns the application-defined attributes for this layer.
   * @returns Application-defined attributes.
   */
  get attr(): Record<string, any> {
    return this._attr
  }

  /**
   * Returns the current lifecycle state for this layer.
   * @returns Current lifecycle state.
   */
  get state(): string | undefined {
    return this._state
  }

  /**
   * Runs after attachment to initialize resources that depend on the parent.
   */
  _addedHook(): void {}

  /**
   * Releases attachment-specific resources when the parent removes this object.
   */
  _removedHook(): void {}

  /**
   * Attaches the underlying objects to their parent and updates the lifecycle state.
   * @param viewer Owning viewer.
   */
  _onAdd(viewer: Viewer): void {
    this._viewer = viewer
    if (!this._delegate) {
      return
    }
    if (this._delegate instanceof Cesium.PrimitiveCollection) {
      if (this._isGround) {
        this._viewer.scene.groundPrimitives.add(this._delegate)
      } else {
        this._viewer.scene.primitives.add(this._delegate)
      }
    } else if (this._delegate instanceof Cesium.ImageryLayer) {
      this._viewer.imageryLayers.add(this._delegate)
    } else {
      this._viewer.dataSources.add(this._delegate)
    }
    this._addedHook && this._addedHook()
    this._state = State.ADDED
  }

  /**
   * Detaches the underlying objects and updates the lifecycle state.
   */
  _onRemove(): void {
    if (!this._delegate) {
      return
    }
    if (this._viewer) {
      this._detachOverlays()
      if (this._delegate instanceof Cesium.PrimitiveCollection) {
        this._delegate.removeAll()
        if (this._isGround) {
          this._viewer.scene.groundPrimitives.remove(this._delegate)
        } else {
          this._viewer.scene.primitives.remove(this._delegate)
        }
      } else if (this._delegate instanceof Cesium.ImageryLayer) {
        this._viewer.imageryLayers.remove(this._delegate, false)
      } else if (this._delegate instanceof Promise) {
        const sources = this._viewer.dataSources
        this._delegate.then((dataSource) => {
          dataSource.entities.removeAll()
          sources.remove(dataSource)
        })
      } else {
        this._delegate.entities && this._delegate.entities.removeAll()
        this._viewer.dataSources.remove(this._delegate)
      }
      this._removedHook && this._removedHook()
      this._state = State.REMOVED
    }
  }

  /**
   * Detaches every tracked overlay before clearing or destroying its Cesium collection.
   */
  _detachOverlays(): void {
    for (const overlay of Object.values(this._cache))
      this._removeOverlay(overlay)
    this._cache = Object.create(null)
  }

  /**
   * Registers an overlay and dispatches its attachment event once.
   * @param overlay Overlay instance.
   */
  _addOverlay(overlay: Overlay): void {
    if (!Object.prototype.hasOwnProperty.call(this._cache, overlay.overlayId)) {
      this._cache[overlay.overlayId] = overlay
      this._delegate && overlay.fire(OverlayEventType.ADD, this)
      if (this._state === State.CLEARED) {
        this._state = State.ADDED
      }
    }
  }

  /**
   * Dispatches removal before forgetting the overlay identifier.
   * @param overlay Overlay instance.
   */
  _removeOverlay(overlay: Overlay): void {
    if (Object.prototype.hasOwnProperty.call(this._cache, overlay.overlayId)) {
      this._delegate && overlay.fire(OverlayEventType.REMOVE, this)
      delete this._cache[overlay.overlayId]
    }
  }

  /**
   * Add overlay.
   * @param overlay Overlay instance.
   * @returns This instance for chaining.
   */
  addOverlay(overlay: Overlay | undefined): this {
    if (overlay) this._addOverlay(overlay)
    return this
  }

  /**
   * Add overlays.
   * @param overlays Overlays.
   * @returns This instance for chaining.
   */
  addOverlays(overlays: Overlay[]): this {
    if (Array.isArray(overlays)) {
      overlays.forEach((item) => {
        this._addOverlay(item)
      })
    }
    return this
  }

  /**
   * Remove overlay.
   * @param overlay Overlay instance.
   * @returns This instance for chaining.
   */
  removeOverlay(overlay: Overlay): this {
    this._removeOverlay(overlay)
    return this
  }

  /**
   * Returns the overlay by overlayId.
   * @param overlayId Internal overlay identifier.
   * @returns The matching overlay, if present in the layer.
   */
  getOverlay(overlayId: string): Overlay | undefined {
    return this._cache[overlayId] || undefined
  }

  /**
   * Looks up an overlay by its application identifier.
   * @param id Application identifier.
   * @returns Overlay.
   */
  getOverlayById(id: string) {
    let overlay = undefined
    Object.keys(this._cache).forEach((key) => {
      if (this._cache[key].id === id) {
        overlay = this._cache[key]
      }
    })
    return overlay
  }

  /**
   * Returns the overlays by attrName and AttrVal.
   * @param attrName Name of the application attribute.
   * @param attrVal Value to match using strict equality.
   * @returns Overlays matching the requested attribute value.
   */
  getOverlaysByAttr(attrName: string, attrVal: unknown) {
    const result: Overlay[] = []
    this.eachOverlay((item: Overlay) => {
      if (item.attr[attrName] === attrVal) {
        result.push(item)
      }
    }, this)
    return result
  }

  /**
   * Iterate through each overlay and pass it as an argument to the callback function.
   * @param method Callback invoked for each matching item.
   * @param context Receiver used when invoking the callback.
   * @returns This instance for chaining.
   */
  eachOverlay(
    method: (overlay: Overlay) => void,
    context?: unknown
  ): this | undefined {
    Object.keys(this._cache).forEach((key) => {
      method && method.call(context || this, this._cache[key])
    })
    return this
  }

  /**
   * Collects the overlays currently registered with this layer.
   * @returns A snapshot of the registered overlays.
   */
  getOverlays() {
    const result: Overlay[] = []
    Object.keys(this._cache).forEach((key) => {
      result.push(this._cache[key])
    })
    return result
  }

  /**
   * Clears the layer.
   */
  clear(): void {}

  /**
   * Removes the layer.
   */
  remove(): void {
    if (this._viewer) {
      this._viewer.removeLayer(this)
    }
  }

  /**
   * Attaches the layer on the supplied parent.
   * @param viewer Owning viewer.
   * @returns This instance for chaining.
   */
  addTo(viewer: Viewer): this {
    if (viewer?.addLayer) {
      viewer.addLayer(this)
    }
    return this
  }

  /**
   * Applies rendering options to the current graphics.
   * @param style Rendering options.
   */
  setStyle(style: Record<string, any>): void {}

  /**
   * Registers a listener for the requested event type.
   * @param type Registered type identifier.
   * @param callback Callback to invoke.
   * @param context Receiver used when invoking the callback.
   * @returns This instance for chaining.
   */
  on(type: EventKey, callback: EventCallback, context?: unknown): this {
    this._layerEvent.on(type, callback, context || this)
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
    this._layerEvent.off(type, callback, context || this)
    return this
  }

  /**
   * Dispatches the payload to listeners of the requested event.
   * @param type Registered type identifier.
   * @param params Event payload.
   * @returns This instance for chaining.
   */
  fire(type: EventKey, params?: unknown): this {
    this._layerEvent.fire(type, params)
    return this
  }

  /**
   * Adds a type identifier to the module registry.
   * @param type Registered type identifier.
   */
  static registerType(type: string): void {
    if (type) {
      LayerType[type.toLocaleUpperCase()] = type.toLocaleLowerCase()
    }
  }

  /**
   * Returns type.
   * @param type Registered type identifier.
   * @returns The identifier registered for this layer type.
   */
  static getLayerType(type: string): string {
    return LayerType[type.toLocaleUpperCase()]
  }
}

export default Layer
