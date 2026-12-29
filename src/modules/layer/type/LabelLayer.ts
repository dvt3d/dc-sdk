/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import { Cesium } from '../../../libs'
import State from '../../state/State'
import { Label } from '../../overlay'
import Layer from '../Layer'

/** Adds label layer data to the scene. */
class LabelLayer extends Layer<import('cesium').CustomDataSource> {
  /** Data source used by LabelLayer. */
  _dataSource: any

  /**
   * Initializes LabelLayer with its Cesium CustomDataSource instance.
   * @param id Application identifier.
   * @param url Resource URL.
   */
  constructor(id?: string, url: string = '') {
    super(id)
    this._dataSource = Cesium.GeoJsonDataSource.load(url)
    this._delegate = new Cesium.CustomDataSource(id)
    this._initLabel()
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this label layer.
   * @returns Registered type identifier.
   */
  get type(): string {
    return Layer.getLayerType('label')
  }

  /**
   * Creates label for LabelLayer.
   * @param entity Source Cesium entity.
   * @returns The label configured for this overlay.
   */
  _createLabel(entity: C.Entity) {
    if (entity.position && entity.name) {
      return Label.fromEntity(entity)
    }
  }

  /**
   * Provides init label for LabelLayer.
   */
  _initLabel(): void {
    this._dataSource.then((dataSource: C.DataSource) => {
      let entities = dataSource.entities.values
      entities.forEach((item: any) => {
        let label = this._createLabel(item)
        this.addOverlay(label)
      })
    })
  }
}

Layer.registerType('label')

export default LabelLayer
