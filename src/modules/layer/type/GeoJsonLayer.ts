/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import type { EventCallback } from '../../../types'
import { Cesium } from '../../../libs'
import State from '../../state/State'
import { Billboard, Polyline, Polygon, Model } from '../../overlay'
import Layer from '../Layer'
import VectorLayer from './VectorLayer'

/** Adds geo json layer data to the scene. */
class GeoJsonLayer extends Layer<Promise<C.GeoJsonDataSource>> {
  /**
   * Initializes GeoJsonLayer.
   * @param id Application identifier.
   * @param url A URL or input supported by the Cesium data source loader.
   * @param options Configuration options.
   */
  constructor(
    id: string,
    url: Parameters<typeof C.GeoJsonDataSource.load>[0],
    options: Parameters<typeof C.GeoJsonDataSource.load>[1] = {}
  ) {
    if (!url) {
      throw new Error('GeoJsonLayer：the url invalid')
    }
    super(id)
    this._delegate = Cesium.GeoJsonDataSource.load(url, options)
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this geo json layer.
   * @returns Registered type identifier.
   */
  get type(): string {
    return Layer.getLayerType('geojson')
  }

  /**
   * Updates the visibility flag for this geo json layer.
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
   * Returns the visibility flag for this geo json layer.
   * @returns Visibility flag.
   */
  get show(): boolean {
    return this._show
  }

  /**
   * Creates billboard for GeoJsonLayer.
   * @param entity Source Cesium entity.
   * @returns The billboard configured for the current overlay.
   */
  _createBillboard(entity: C.Entity) {
    if (entity.position && entity.billboard) {
      return Billboard.fromEntity(entity)
    }
  }

  /**
   * Returns polyline Entity.
   * @param entity Source Cesium entity.
   * @returns The polyline configured for this overlay.
   */
  _createPolyline(entity: C.Entity) {
    if (entity.polyline) {
      return Polyline.fromEntity(entity)
    }
  }

  /**
   * Returns polygon Entity.
   * @param entity Source Cesium entity.
   * @returns The polygon configured for this overlay.
   */
  _createPolygon(entity: C.Entity) {
    if (entity.polygon) {
      return Polygon.fromEntity(entity)
    }
  }

  /**
   * Returns model Entity.
   * @param entity Source Cesium entity.
   * @param modelUrl Model url.
   * @returns The model configured for the overlay.
   */
  _createModel(entity: C.Entity, modelUrl: string) {
    if (entity) {
      return Model.fromEntity(entity, modelUrl)
    }
  }

  /**
   * Iterates over overlay for GeoJsonLayer.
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

  /**
   * Converts to VectorLayer.
   * @returns Layer.
   */
  toVectorLayer() {
    let layer = new VectorLayer(this.id)
    this.eachOverlay((item: any) => {
      if (item.billboard) {
        layer.addOverlay(this._createBillboard(item))
      } else if (item.polyline) {
        layer.addOverlay(this._createPolyline(item))
      } else if (item.polygon) {
        layer.addOverlay(this._createPolygon(item))
      }
    }, this)
    return layer
  }

  /**
   * Converts to VectorLayer.
   * @param modelUrl Model url.
   * @returns Layer.
   */
  toModelLayer(modelUrl: string) {
    let layer = new VectorLayer(this.id)
    this.eachOverlay((item: any) => {
      layer.addOverlay(this._createModel(item, modelUrl))
    }, this)
    return layer
  }
}

Layer.registerType('geojson')

export default GeoJsonLayer
