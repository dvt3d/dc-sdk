/**
 * @Author : Caven Chen
 */

import { Cesium } from '../../../libs'
import State from '../../state/State'
import Layer from '../Layer'

/** Adds raster tile layer data to the scene. */
class RasterTileLayer extends Layer<import('cesium').ImageryLayer> {
  /**
   * Initializes RasterTileLayer.
   * @param id Application identifier.
   * @param provider Provider.
   * @param options Configuration options.
   */
  constructor(id: string, provider: any, options: Record<string, any>) {
    super(id)
    this._delegate = Cesium.ImageryLayer.fromProviderAsync(provider, options)
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this raster tile layer.
   * @returns Registered type identifier.
   */
  get type(): string {
    return Layer.getLayerType('raster-tile')
  }
}

Layer.registerType('raster-tile')

export default RasterTileLayer
