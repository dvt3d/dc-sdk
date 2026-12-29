/**
 * @Author : Caven Chen
 */

import Widget from '../Widget'
import State from '../../state/State'
import { DomUtil } from '../../utils'

/** Installs the map switch control on a viewer. */
class MapSwitch extends Widget {
  /** Config used by MapSwitch. */
  _config: any

  /** Cache used by MapSwitch. */
  _cache: any

  /**
   * Initializes MapSwitch.
   */
  constructor() {
    super()
    this._wrapper = DomUtil.create('div', 'widget map-switch')
    this._config = undefined
    this._cache = []
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this map switch.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Widget.getWidgetType('map_switch')
  }

  /**
   * Synchronizes the widget with its enabled state.
   */
  _enableHook(): void {
    !this._wrapper.parentNode &&
      this._viewer &&
      this._viewer.widgetContainer.appendChild(this._wrapper)
  }

  /**
   * Connects the widget to the viewer during installation.
   */
  _installHook(): void {
    const self = this
    Object.defineProperty(this._viewer, 'mapSwitch', {
      /**
       * Resolves the property from the installed widget instance.
       * @returns This instance for chaining.
       */
      get() {
        return self
      },
    })
    this.enable = true
    // let self = this
    /**
     * Handles the onmouseover DOM event for MapSwitch.
     */
    this._wrapper.onmouseover = () => {
      let width = 80
      let rightMargin = 5
      if (self._cache.length > 0) {
        width = self._cache.length * (width + rightMargin) - rightMargin
      }
      this._wrapper.style.width = `${width}px`
    }
    /**
     * Handles the onmouseout DOM event for MapSwitch.
     */
    this._wrapper.onmouseout = () => {
      self._wrapper.style.width = `80px`
    }
  }

  /**
   * Adds item for MapSwitch.
   * @param map Map.
   */
  _addItem(map: any): void {
    let mapEl = DomUtil.create('div', 'map-item', this._wrapper)
    let index = this._cache.length ? this._cache.length - 1 : 0
    index === 0 && DomUtil.addClass(mapEl, 'active')
    mapEl.setAttribute('data-index', String(index))
    /**
     * Handles the onclick DOM event for MapSwitch.
     * @param e Event dispatched by the active input handler.
     */
    mapEl.onclick = (e: MouseEvent) => {
      let old = document.getElementsByClassName('map-item active')
      if (old && old.length) {
        old[0].className = 'map-item'
      }
      if (this._viewer) {
        if (!(e.target instanceof HTMLElement)) return
        e.target.className = 'map-item active'
        this._viewer.changeBaseLayer(
          Number(e.target.getAttribute('data-index')) || 0
        )
      }
    }
    if (map.iconUrl) {
      mapEl.style.cssText = `
       background:url(${map.iconUrl});
    `
    }
    let span = DomUtil.create('span', '', mapEl)
    span.innerHTML = map.name || '地图'
  }

  /**
   * Adds map for MapSwitch.
   * @param map Map.
   */
  addMap(map: Record<string, any> = {}): void {
    if (this._enable) {
      this._cache.push(map)
      this._addItem(map)
      if (this._cache.length > 1) {
        this._wrapper.style.visibility = 'visible'
      }
    }
  }
}

Widget.registerType('map_switch')

export default MapSwitch
