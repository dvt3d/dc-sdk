/**
 * @Author : Caven Chen
 */

import type Layer from '../layer/Layer'
import type { EventKey, EventCallback, ContextMenuItem } from '../../types'
import { Cesium } from '../../libs'
import State from '../state/State'
import { Util } from '../utils'
import { OverlayEventType, OverlayEvent } from '../event'
import OverlayType from './OverlayType'

/** Coordinates rendering, picking and attachment to a parent layer. */
class Overlay<TDelegate = any> {
  /** Unique identifier assigned when the instance is created. */
  _id: string

  /** Application-defined identifier used for lookups. */
  _bid: string

  /** Rendered entity, primitive or pending asynchronous object. */
  _delegate: any

  /** Layer associated with the current operation. */
  _layer?: Layer &
    Partial<
      Pick<
        import('../layer/type/PrimitiveLayer').default,
        'points' | 'billboards' | 'polylines' | 'labels' | 'clouds'
      >
    >

  /** Current lifecycle state. */
  _state: string | undefined

  /** Generation counter used to ignore stale asynchronous attachments. */
  _attachment: number = 0

  /** Requested visibility, including while resources are loading. */
  _show: boolean

  /** Rendering overrides retained across updates. */
  _style: Record<string, any>

  /** Application data associated with this instance. */
  _attr: Record<string, any>

  /** Whether pointer events may reach objects behind this overlay. */
  _allowDrillPicking: boolean

  /** Menu items displayed for this object. */
  _contextMenu: ContextMenuItem[]

  /** Dispatches overlay lifecycle and input events. */
  _overlayEvent: OverlayEvent

  /**
   * Initializes Overlay.
   */
  constructor() {
    this._id = Util.uuid()
    this._bid = Util.uuid() // Business id
    this._delegate = undefined
    this._layer = undefined
    this._state = undefined
    this._show = true
    this._style = {}
    this._attr = {}
    this._allowDrillPicking = false
    this._contextMenu = []
    this._overlayEvent = new OverlayEvent()
    this._overlayEvent.on(OverlayEventType.ADD, this._onAdd, this)
    this._overlayEvent.on(OverlayEventType.REMOVE, this._onRemove, this)
  }

  /**
   * Returns the internal overlay identifier for this overlay.
   * @returns Internal overlay identifier.
   */
  get overlayId(): string {
    return this._id
  }

  /**
   * Returns the registered type identifier for this overlay.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return ''
  }

  /**
   * Updates the application identifier for this overlay.
   * @param id Application identifier.
   */
  set id(id: string) {
    this._bid = id
  }

  /**
   * Returns the application identifier for this overlay.
   * @returns Application identifier.
   */
  get id(): string {
    return this._bid
  }

  /**
   * Updates the visibility flag for this overlay.
   * @param show Visibility flag.
   */
  set show(show: boolean) {
    this._show = show
    if (Util.isPromise(this._delegate)) {
      this._delegate.then((obj: any) => {
        obj.show = this._show
      })
    } else {
      this._delegate && (this._delegate.show = this._show)
    }
  }

  /**
   * Returns the visibility flag for this overlay.
   * @returns Visibility flag.
   */
  get show(): boolean {
    return this._show
  }

  /**
   * Updates the application-defined attributes for this overlay.
   * @param attr Application-defined attributes.
   */
  set attr(attr: Record<string, any>) {
    this._attr = attr
  }

  /**
   * Returns the application-defined attributes for this overlay.
   * @returns Application-defined attributes.
   */
  get attr(): Record<string, any> {
    return this._attr
  }

  /**
   * Updates the flag for picking through overlapping objects for this overlay.
   * @param allowDrillPicking Flag for picking through overlapping objects.
   */
  set allowDrillPicking(allowDrillPicking: boolean) {
    this._allowDrillPicking = allowDrillPicking
  }

  /**
   * Returns the flag for picking through overlapping objects for this overlay.
   * @returns Flag for picking through overlapping objects.
   */
  get allowDrillPicking(): boolean {
    return this._allowDrillPicking
  }

  /**
   * Returns the overlay event for this overlay.
   * @returns Overlay event.
   */
  get overlayEvent(): OverlayEvent {
    return this._overlayEvent
  }

  /**
   * Returns the underlying Cesium object for this overlay.
   * @returns Underlying Cesium object.
   */
  get delegate(): TDelegate {
    return this._delegate
  }

  /**
   * Returns the current lifecycle state for this overlay.
   * @returns Current lifecycle state.
   */
  get state(): string | undefined {
    return this._state
  }

  /**
   * Updates the context menu entries for this overlay.
   * @param menus Menus.
   */
  set contextMenu(menus: ContextMenuItem[]) {
    this._contextMenu = menus
  }

  /**
   * Returns the context menu entries for this overlay.
   * @returns Context menu entries.
   */
  get contextMenu(): ContextMenuItem[] {
    return this._contextMenu
  }

  /**
   * Selects the primitive collection that owns this overlay type.
   * @param type Registered type identifier.
   * @returns Collection.
   */
  _getLayerCollection(type: string | undefined) {
    let collection = undefined
    switch (type) {
      case 'point_primitive':
        collection = this._layer?.points
        break
      case 'billboard_primitive':
      case 'bounce_billboard_primitive':
        collection = this._layer?.billboards
        break
      case 'label_primitive':
      case 'bounce_label_primitive':
        collection = this._layer?.labels
        break
      case 'polyline_primitive':
        collection = this._layer?.polylines
        break
      case 'cloud_primitive':
        collection = this._layer?.clouds
        break
      default:
        break
    }
    return collection
  }

  /**
   * Prepares the renderable geometry and appearance before the overlay enters its layer.
   */
  _mountedHook(): void {}

  /**
   * Runs after attachment to initialize resources that depend on the parent.
   * @returns False if no delegate is available for picking.
   */
  _addedHook() {
    if (!this._delegate) {
      return false
    }
    if (this._delegate instanceof Promise) {
      const attachment = this._attachment
      this._delegate.then((obj) => {
        if (this._attachment !== attachment) return
        obj.layerId = this._layer?.layerId
        obj.overlayId = this._id
      })
    } else {
      this._delegate.layerId = this._layer?.layerId
      this._delegate.overlayId = this._id
    }
  }

  /**
   * Releases attachment-specific resources when the parent removes this object.
   */
  _removedHook(): void {}

  /**
   * Attaches the underlying objects to their parent and updates the lifecycle state.
   * @param layer Target layer.
   */
  _onAdd(layer: Layer): void {
    if (!layer) {
      return
    }
    const attachment = ++this._attachment
    this._layer = layer

    this._mountedHook && this._mountedHook()

    // for Entity
    if (this._layer?.delegate?.entities && this._delegate) {
      this._layer.delegate.entities.add(this._delegate)
    }
    // for Primitive
    else if (this._layer?.delegate?.add) {
      let collection = this._getLayerCollection(this.type)
      if (collection) {
        this._delegate && (this._delegate = collection.add(this._delegate))
        Util.merge(this._delegate, this._style)
        // for bounce primitive
        if ('update' in this && 'destroy' in this) {
          this._layer.delegate.add(this)
        }
      } else if (Util.isPromise(this._delegate)) {
        // for 3d-tiles and i3s
        this._delegate.then((obj: any) => {
          if (this._attachment === attachment && this._layer === layer)
            layer.delegate.add(obj)
        })
      } else if ('update' in this && 'destroy' in this) {
        this._layer.delegate.add(this)
      } else {
        this._delegate && this._layer.delegate.add(this._delegate)
      }
    }
    this._addedHook && this._addedHook()
    this._state = State.ADDED
  }

  /**
   * Detaches the underlying objects and updates the lifecycle state.
   */
  _onRemove(): void {
    if (!this._layer) {
      return
    }
    ++this._attachment
    // for Entity
    if (this._layer?.delegate?.entities) {
      this._layer.delegate.entities.remove(this._delegate)
    }
    // for Primitive
    else if (this._layer?.delegate?.remove) {
      let collection = this._getLayerCollection(this.type)
      if (collection) {
        this._delegate && collection.remove(this._delegate)
        // for bounce primitive
        if ('update' in this && 'destroy' in this) {
          this._layer.delegate.remove(this)
        }
      } else if (Util.isPromise(this._delegate)) {
        // for 3d-tiles and i3s
        const owner = this._layer.delegate
        this._delegate.then((obj: any) => {
          if (!owner.isDestroyed?.() && owner.contains(obj)) owner.remove(obj)
        })
      } else if ('update' in this && 'destroy' in this) {
        this._layer.delegate.remove(this)
      } else {
        this._delegate && this._layer.delegate.remove(this._delegate)
      }
    }
    this._removedHook && this._removedHook()
    this._layer = undefined
    this._state = State.REMOVED
  }

  /**
   * Configures the text and appearance of the attached label.
   * @param text Text displayed by the label.
   * @param textStyle Label graphics options.
   * @returns This instance for chaining.
   */
  setLabel(text: string, textStyle?: Record<string, any>): this {
    if (!this._delegate) {
      return this
    }
    if (this._delegate instanceof Cesium.Entity) {
      this._delegate.label = new Cesium.LabelGraphics({ ...textStyle, text })
    }
    return this
  }

  /**
   * Applies rendering options to the current graphics.
   * @param style Rendering options.
   * @returns This instance for chaining.
   */
  setStyle(style: Record<string, any>): this {
    return this
  }

  /**
   * Removes the overlay.
   * @returns This instance for chaining.
   */
  remove(): this {
    if (this._layer) {
      this._layer.removeOverlay(this)
    }
    return this
  }

  /**
   * Attaches the overlay on the supplied parent.
   * @param layer Target layer.
   * @returns This instance for chaining.
   */
  addTo(layer: Layer): this {
    if (layer && layer.addOverlay) {
      layer.addOverlay(this)
    }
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
    return this
  }

  /**
   * Dispatches the payload to listeners of the requested event.
   * @param type Registered type identifier.
   * @param params Event payload.
   * @returns This instance for chaining.
   */
  fire(type: EventKey, params?: unknown): this {
    this._overlayEvent.fire(type, params)
    return this
  }

  /**
   * Adds a type identifier to the module registry.
   * @param type Registered type identifier.
   */
  static registerType(type: string): void {
    if (type) {
      OverlayType[type.toLocaleUpperCase()] = type.toLocaleLowerCase()
    }
  }

  /**
   * Retrieves overlay type for Overlay.
   * @param type Registered type identifier.
   * @returns The registered overlay identifier, if found.
   */
  static getOverlayType(type: string) {
    return OverlayType[type.toLocaleUpperCase()] || undefined
  }
}

export default Overlay
