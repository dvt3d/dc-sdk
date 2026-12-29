/**
 * @Author : Caven Chen
 */

import State from '../../state/State'
import GeoJsonLayer from './GeoJsonLayer'
import Layer from '../Layer'

/** TopoJsonLayer specializes GeoJsonLayer for topo json layer. */
class TopoJsonLayer extends GeoJsonLayer {
  /**
   * Initializes TopoJsonLayer.
   * @param id Application identifier.
   * @param url Resource URL.
   * @param options Configuration options.
   */
  constructor(id: string, url: string, options: Record<string, any> = {}) {
    if (!url) {
      throw new Error('TopoJsonLayer：the url invalid')
    }
    super(id, url, options)
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this topo json layer.
   * @returns Registered type identifier.
   */
  get type(): string {
    return Layer.getLayerType('topojson')
  }
}

GeoJsonLayer.registerType('topojson')

export default TopoJsonLayer
