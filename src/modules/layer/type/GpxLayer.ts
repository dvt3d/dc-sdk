/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import type { EventCallback } from '../../../types'
import { Cesium } from '../../../libs'
import State from '../../state/State'
import Layer from '../Layer'

/** Adds gpx layer data to the scene. */
class GpxLayer extends Layer<Promise<C.GpxDataSource>> {
  /**
   * Initializes GpxLayer.
   * @param id Application identifier.
   * @param url A URL or input supported by the Cesium data source loader.
   * @param options Configuration options.
   */
  constructor(
    id: string,
    url: Parameters<typeof C.GpxDataSource.load>[0],
    options: Parameters<typeof C.GpxDataSource.load>[1] = {}
  ) {
    if (!url) {
      throw new Error('GpxLayer: the url is empty')
    }
    super(id)
    this._delegate = Cesium.GpxDataSource.load(url, options)
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this gpx layer.
   * @returns Registered type identifier.
   */
  get type(): string {
    return Layer.getLayerType('gpx')
  }

  /**
   * Updates the visibility flag for this gpx layer.
   * @param show Visibility flag.
   */
  set show(show: boolean) {
    this._show = show
    this._delegate &&
      this._delegate.then((dataSource: C.DataSource) => {
        dataSource.show = this._show
      })
  }

  /**
   * Returns the visibility flag for this gpx layer.
   * @returns Visibility flag.
   */
  get show(): boolean {
    return this._show
  }

  /**
   * Iterates over overlay for GpxLayer.
   * @param method Callback invoked for each matching item.
   * @param context Receiver used when invoking the callback.
   * @returns This instance for chaining.
   */
  eachOverlay(method: EventCallback, context?: unknown) {
    if (this._delegate) {
      this._delegate.then((dataSource: C.DataSource) => {
        let entities = dataSource.entities.values
        entities.forEach((item: C.Entity) => {
          method.call(context, item)
        })
      })
      return this
    }
  }
}

Layer.registerType('gpx')

export default GpxLayer
