/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import Widget from '../Widget'
import State from '../../state/State'
import { DomUtil } from '../../utils'

/** Installs the tooltip control on a viewer. */
class Tooltip extends Widget {
  /**
   * Initializes Tooltip.
   */
  constructor() {
    super()
    this._wrapper = DomUtil.create('div', 'widget tool-tip')
    this._ready = true
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this tooltip.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Widget.getWidgetType('tooltip')
  }

  /**
   * Connects the widget to the viewer during installation.
   */
  _installHook(): void {
    const self = this
    Object.defineProperty(this._viewer, 'tooltip', {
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
   * Updates window coord for Tooltip.
   * @param windowCoord Window coord.
   */
  _updateWindowCoord(windowCoord: C.Cartesian2): void {
    let x = windowCoord.x + 10
    let y = windowCoord.y - this._wrapper.offsetHeight / 2

    // x += offset.x
    // y += offset.y
    this._wrapper.style.cssText = `
    visibility:visible;
    z-index:1;
    transform:translate3d(${Math.round(x)}px,${Math.round(y)}px, 0);
    `
  }

  /**
   * Displays at for Tooltip.
   * @param position Geographic position.
   * @param content Content to display.
   * @returns This instance for chaining.
   */
  showAt(
    position: import('cesium').Cartesian2,
    content: string | HTMLElement
  ): this {
    if (!this._enable) {
      return this
    }

    position && this._updateWindowCoord(position)
    this.setContent(content)
    return this
  }
}

Widget.registerType('tooltip')

export default Tooltip
