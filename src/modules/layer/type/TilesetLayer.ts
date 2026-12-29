/**
 * @Author : Caven Chen
 */

import { Cesium } from '../../../libs'
import State from '../../state/State'
import Layer from '../Layer'

/**
 * TilesetLayer is used to add various tileset
 */
class TilesetLayer extends Layer<import('cesium').PrimitiveCollection> {
  /**
   * Initializes TilesetLayer with its Cesium PrimitiveCollection instance.
   * @param id Application identifier.
   */
  constructor(id?: string) {
    super(id)
    this._delegate = new Cesium.PrimitiveCollection()
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this tileset layer.
   * @returns Registered type identifier.
   */
  get type(): string {
    return Layer.getLayerType('tileset')
  }

  /**
   * Clears the tileset layer.
   * @returns This instance for chaining.
   */
  clear(): this {
    this._detachOverlays()
    this._delegate.removeAll()
    this._state = State.CLEARED
    return this
  }
}

Layer.registerType('tileset')

export default TilesetLayer
