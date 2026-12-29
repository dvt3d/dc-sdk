/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import { Cesium } from '../../../libs'
import Overlay from '../Overlay'
import State from '../../state/State'

/** Renders a i3 s overlay on a map layer. */
class I3S extends Overlay<Promise<C.I3SDataProvider>> {
  /**
   * Initializes I3S.
   * @param url Resource URL.
   * @param options Configuration options.
   */
  constructor(url: string | C.Resource, options: Record<string, any> = {}) {
    super()
    this._delegate = Cesium.I3SDataProvider.fromUrl(url, options)
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this i3 s.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('i3s')
  }

  /**
   * Invokes the callback after the I3S data provider finishes loading.
   * @param callback Callback to invoke.
   * @returns This instance for chaining.
   */
  ready(callback: (value: any) => void): this {
    this._delegate.then(callback)
    return this
  }

  /**
   * Configures the text and appearance of the attached label.
   * @param text Text displayed by the label.
   * @param textStyle Label graphics options.
   * @returns This instance for chaining.
   */
  setLabel(text: string, textStyle?: Record<string, any>): this {
    console.warn('not support this function')
    return this
  }
}

Overlay.registerType('i3s')

export default I3S
