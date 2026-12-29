/**
 * @Author : Caven Chen
 */

import { Cesium } from '../../../libs'
import State from '../../state/State'
import Layer from '../Layer'

/** Adds dynamic layer data to the scene. */
class DynamicLayer extends Layer<import('cesium').CustomDataSource> {
  /**
   * Initializes DynamicLayer with its Cesium CustomDataSource instance.
   * @param id Application identifier.
   */
  constructor(id?: string) {
    super(id)
    this._delegate = new Cesium.CustomDataSource(id)
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this dynamic layer.
   * @returns Registered type identifier.
   */
  get type(): string {
    return Layer.getLayerType('dynamic')
  }

  /**
   * Clears the dynamic layer.
   * @returns This instance for chaining.
   */
  clear(): this {
    this._detachOverlays()
    this._delegate.entities && this._delegate.entities.removeAll()
    this._state = State.CLEARED
    return this
  }
}

Layer.registerType('dynamic')

export default DynamicLayer
