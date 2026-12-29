/**
 * @Author : Caven Chen
 */

import { Cesium } from '../../../libs'
import State from '../../state/State'
import Layer from '../Layer'

/**
 * I3SLayer is used to add various I3S
 */
class I3SLayer extends Layer<import('cesium').PrimitiveCollection> {
  /**
   * Initializes I3SLayer with its Cesium PrimitiveCollection instance.
   * @param id Application identifier.
   */
  constructor(id?: string) {
    super(id)
    this._delegate = new Cesium.PrimitiveCollection()
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this i3 slayer.
   * @returns Registered type identifier.
   */
  get type(): string {
    return Layer.getLayerType('i3s')
  }

  /**
   * Clears the i3 slayer.
   * @returns This instance for chaining.
   */
  clear(): this {
    this._detachOverlays()
    this._delegate.removeAll()
    this._state = State.CLEARED
    return this
  }
}

Layer.registerType('i3s')

export default I3SLayer
