/**
 * @Author : Caven Chen
 */

import Widget from '../Widget'
import State from '../../state/State'
import { DomUtil } from '../../utils'

/** Installs the loading mask control on a viewer. */
class LoadingMask extends Widget {
  /**
   * Initializes LoadingMask.
   */
  constructor() {
    super()
    this._wrapper = DomUtil.create('div', 'widget loading-mask')
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this loading mask.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Widget.getWidgetType('loading_mask')
  }

  /**
   * Connects the widget to the viewer during installation.
   */
  _installHook(): void {
    const self = this
    Object.defineProperty(this._viewer, 'loadingMask', {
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
   * Builds the DOM content shown inside the widget container.
   */
  _mountContent(): void {
    let el = DomUtil.parseDom(
      `
        <span></span>
        <span></span>
        <span></span>
        <span></span>
        <span></span>
    `,
      true,
      'loading'
    )
    this._wrapper.appendChild(el)
    this._ready = true
  }
}

Widget.registerType('loading_mask')

export default LoadingMask
