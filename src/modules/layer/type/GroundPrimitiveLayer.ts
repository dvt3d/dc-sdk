/**
 * @Author : Caven Chen
 */

import { Cesium } from '../../../libs'
import State from '../../state/State'
import Layer from '../Layer'

/** Adds ground primitive layer data to the scene. */
class GroundPrimitiveLayer extends Layer<import('cesium').PrimitiveCollection> {
  /**
   * Initializes GroundPrimitiveLayer with its Cesium PrimitiveCollection instance.
   * @param id Application identifier.
   */
  constructor(id?: string) {
    super(id)
    this._delegate = new Cesium.PrimitiveCollection()
    this._isGround = true
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this ground primitive layer.
   * @returns Registered type identifier.
   */
  get type(): string {
    return Layer.getLayerType('ground_primitive')
  }

  /**
   * Clears the ground primitive layer.
   * @returns This instance for chaining.
   */
  clear(): this {
    this._detachOverlays()
    this._delegate && this._delegate.removeAll()
    this._state = State.CLEARED
    return this
  }
}

Layer.registerType('ground_primitive')

export default GroundPrimitiveLayer
