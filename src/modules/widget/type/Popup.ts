/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import { Cesium } from '../../../libs'
import Widget from '../Widget'
import State from '../../state/State'
import { DomUtil } from '../../utils'

/** Installs the popup control on a viewer. */
class Popup extends Widget {
  /** Config used by Popup. */
  _config: any

  /** Current location of the object. */
  _position?: import('cesium').Cartesian3

  /**
   * Initializes Popup.
   */
  constructor() {
    super()
    this._wrapper = DomUtil.create('div', 'widget popup')
    this._config = { customClass: '' }
    this._position = undefined
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this popup.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Widget.getWidgetType('popup')
  }

  /**
   * Updates the config for this popup.
   * @param config Config.
   */
  set config(config: Record<string, any>) {
    this._config = config
    config.customClass && this._setCustomClass()
  }

  /**
   * Subscribes to the input and scene events required while active.
   */
  _bindEvent(): void {
    if (this._viewer && this._wrapper) {
      let self = this
      let scene = this._viewer.scene
      scene.postRender.addEventListener(() => {
        if (
          self._position &&
          self._enable &&
          self._updateWindowCoord &&
          self._wrapper.style.visibility === 'visible'
        ) {
          let windowCoord = Cesium.SceneTransforms.worldToWindowCoordinates(
            scene,
            self._position
          )
          windowCoord && self._updateWindowCoord(windowCoord)
        }
      })
    }
  }

  /**
   * Builds the DOM content shown inside the widget container.
   */
  _mountContent(): void {
    this._wrapper.style.visibility = 'hidden'
  }

  /**
   * Connects the widget to the viewer during installation.
   */
  _installHook(): void {
    this.enable = true
    this._bindEvent()
    const self = this
    Object.defineProperty(this._viewer, 'popup', {
      /**
       * Resolves the property from the installed widget instance.
       * @returns This instance for chaining.
       */
      get() {
        return self
      },
    })
  }

  /**
   * Updates window coord for Popup.
   * @param windowCoord Window coord.
   */
  _updateWindowCoord(windowCoord: C.Cartesian2): void {
    let x = windowCoord.x - this._wrapper.offsetWidth / 2
    let y = windowCoord.y - this._wrapper.offsetHeight

    if (this._config.position === 'topleft') {
      x = windowCoord.x - this._wrapper.offsetWidth
      y = windowCoord.y - this._wrapper.offsetHeight
    } else if (this._config.position === 'topright') {
      x = windowCoord.x
      y = windowCoord.y - this._wrapper.offsetHeight
    } else if (this._config.position === 'bottomleft') {
      x = windowCoord.x - this._wrapper.offsetWidth
      y = windowCoord.y
    } else if (this._config.position === 'bottomright') {
      x = windowCoord.x
      y = windowCoord.y
    }
    this._wrapper.style.cssText = `
    visibility:visible;
    z-index:1;
    transform:translate3d(${Math.round(x)}px,${Math.round(y)}px, 0);
    `
  }

  /**
   * Configures custom class for Popup.
   */
  _setCustomClass(): void {
    DomUtil.setClass(this._wrapper, `widget popup ${this._config.customClass}`)
  }

  /**
   * Setting  wrapper.
   * @param wrapper Wrapper.
   * @returns This instance for chaining.
   */
  setWrapper(wrapper: HTMLElement): this {
    if (wrapper && wrapper instanceof Element) {
      this._wrapper = wrapper
      DomUtil.addClass(this._wrapper, 'widget popup')
    }
    return this
  }

  /**
   * Setting widget position.
   * @param position Geographic position.
   * @returns This instance for chaining.
   */
  setPosition(position: import('cesium').Cartesian3): this {
    this._position = position
    this._wrapper &&
      (this._wrapper.style.cssText = `
    visibility:visible;
    `)
    return this
  }

  /**
   * Displays at for Popup.
   * @param position Geographic position.
   * @param content Content to display.
   * @returns This instance for chaining.
   */
  showAt(
    position: import('cesium').Cartesian3,
    content: string | HTMLElement
  ): this {
    this.setPosition(position).setContent(content)
    return this
  }
}

Widget.registerType('popup')

export default Popup
