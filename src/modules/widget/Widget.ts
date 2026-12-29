/**
 * @Author : Caven Chen
 */

import type Viewer from '../viewer/Viewer'
import type * as C from 'cesium'
import State from '../state/State'
import WidgetType from './WidgetType'

/** Widget manages widget state and operations. */
class Widget {
  /** Viewer that owns the current session. */
  _viewer!: Viewer

  /** Whether this feature is active. */
  _enable: boolean

  /** Root element for this control. */
  _wrapper: any

  /** Whether initialization has finished. */
  _ready: boolean

  /** Current lifecycle state. */
  _state: string | undefined

  /**
   * Initializes Widget.
   */
  constructor() {
    this._enable = false
    this._wrapper = undefined
    this._ready = false
  }

  /**
   * Updates the enabled state for this widget.
   * @param enable Enabled state.
   */
  set enable(enable: boolean) {
    if (this._enable === enable) {
      return
    }
    this._enable = enable
    this._state = this._enable ? State.ENABLED : State.DISABLED
    this._enableHook && this._enableHook()
  }

  /**
   * Returns the enabled state for this widget.
   * @returns Enabled state.
   */
  get enable(): boolean {
    return this._enable
  }

  /**
   * Returns the current lifecycle state for this widget.
   * @returns Current lifecycle state.
   */
  get state(): string | undefined {
    return this._state
  }

  /**
   * Builds the DOM content shown inside the widget container.
   */
  _mountContent(): void {}

  /**
   * Subscribes to the input and scene events required while active.
   */
  _bindEvent(): void {}

  /**
   * Detaches the listeners installed for the active session.
   */
  _unbindEvent(): void {}

  /**
   * Synchronizes the widget with its enabled state.
   */
  _enableHook(): void {
    !this._ready && this._mountContent()
    if (this._enable) {
      !this._wrapper.parentNode &&
        this._viewer.widgetContainer.appendChild(this._wrapper)
      this._bindEvent()
    } else {
      this._unbindEvent()
      this._wrapper.parentNode &&
        this._viewer.widgetContainer.removeChild(this._wrapper)
    }
  }

  /**
   * Updating the Widget location requires subclass overrides.
   * @param windowCoord Window coord.
   */
  _updateWindowCoord(windowCoord: C.Cartesian2): void {}

  /**
   * Connects the widget to the viewer during installation.
   */
  _installHook(): void {}

  /**
   * Retrieves viewer offset for Widget.
   * @returns Horizontal and vertical offsets of the viewer in pixels.
   */
  _getViewerOffset() {
    if (!this._viewer) {
      return { x: 0, y: 0 }
    }
    return this._viewer.getOffset()
  }

  /**
   * Installs the widget.
   * @param viewer Owning viewer.
   */
  install(viewer: Viewer): void {
    this._viewer = viewer
    /**
     * do installHook
     */
    this._installHook && this._installHook()
    this._state = State.INSTALLED
  }

  /**
   * Setting  wrapper.
   * @param wrapper Wrapper.
   * @returns This instance for chaining.
   */
  setWrapper(wrapper: HTMLElement): this {
    return this
  }

  /**
   * Setting widget content.
   * @param content Content to display.
   * @returns This instance for chaining.
   */
  setContent(content: string | HTMLElement): this {
    if (content && typeof content === 'string') {
      this._wrapper.innerHTML = content
    } else if (content && content instanceof Element) {
      while (this._wrapper.hasChildNodes()) {
        this._wrapper.removeChild(this._wrapper.firstChild)
      }
      this._wrapper.appendChild(content)
    }
    return this
  }

  /**
   * Hides the widget.
   */
  hide(): void {
    this._wrapper &&
      (this._wrapper.style.cssText = `
    visibility:hidden;
    `)
  }

  /**
   * Adds a type identifier to the module registry.
   * @param type Registered type identifier.
   */
  static registerType(type: string): void {
    if (type) {
      WidgetType[type.toLocaleUpperCase()] = type.toLocaleLowerCase()
    }
  }

  /**
   * Retrieves widget type for Widget.
   * @param type Registered type identifier.
   * @returns The registered widget identifier, if found.
   */
  static getWidgetType(type: string) {
    return WidgetType[type.toLocaleUpperCase()] || undefined
  }
}

export default Widget
