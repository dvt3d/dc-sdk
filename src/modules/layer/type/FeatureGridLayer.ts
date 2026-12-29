/**
 * @Author : Caven Chen
 */

import type Viewer from '../../viewer/Viewer'
import type * as C from 'cesium'
import { Cesium } from '../../../libs'
import State from '../../state/State'
import Layer from '../Layer'
import VectorLayer from './VectorLayer'

const DEF_OPTS = {
  name: '',
  count: 10,
  maximumLevel: 21,
  dataProperty: '',
  /**
   * Provides callback for FeatureGridLayer.
   * @returns Null.
   */
  callback: () => {
    return null
  },
}

/** Adds feature grid layer data to the scene. */
class FeatureGridLayer extends Layer {
  /** Url used by FeatureGridLayer. */
  _url: string

  /** Configuration applied to the current session. */
  _options: Record<string, any>

  /** Level layers used by FeatureGridLayer. */
  _levelLayers: any

  /** Tile width used by FeatureGridLayer. */
  _tileWidth: number

  /** Tile height used by FeatureGridLayer. */
  _tileHeight: number

  /** Maximum level used by FeatureGridLayer. */
  _maximumLevel: number

  /** Tiling scheme used by FeatureGridLayer. */
  _tilingScheme: import('cesium').TilingScheme

  /** Rectangle used by FeatureGridLayer. */
  _rectangle: import('cesium').Rectangle

  /** Credit used by FeatureGridLayer. */
  _credit: import('cesium').Credit | undefined

  /** Token used by FeatureGridLayer. */
  _token: string | undefined

  /** Imagery layer used by FeatureGridLayer. */
  _imageryLayer: any

  /** Imagery used by FeatureGridLayer. */
  _imagery: any

  /**
   * Initializes FeatureGridLayer with its Cesium GeographicTilingScheme instance.
   * @param id Application identifier.
   * @param url Resource URL.
   * @param options Configuration options.
   */
  constructor(id: string, url: string, options: Record<string, any> = {}) {
    super(id)
    this._url = url
    this._options = {
      ...DEF_OPTS,
      ...options,
    }
    this._levelLayers = {}
    this._tileWidth = 256
    this._tileHeight = 256
    this._maximumLevel = this._options.maximumLevel
    this._tilingScheme =
      this._options.tilingScheme || new Cesium.GeographicTilingScheme()
    this._rectangle = this._tilingScheme.rectangle
    this._credit = undefined
    this._token = undefined
    for (let i = 0; i < this.maximumLevel; i++) {
      this._levelLayers[String(i)] = new VectorLayer(id + '-grid-' + i)
    }
    this._imageryLayer = undefined
    this._imagery = document.createElement('canvas')
    this._imagery.width = this._tileWidth
    this._imagery.height = this._tileHeight
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this feature grid layer.
   * @returns Registered type identifier.
   */
  get type(): string {
    return Layer.getLayerType('feature_grid')
  }

  /**
   * Returns the resource URL for this feature grid layer.
   * @returns Resource URL.
   */
  get url(): string {
    return this._url
  }

  /**
   * Updates the visibility flag for this feature grid layer.
   * @param show Visibility flag.
   */
  set show(show: boolean) {
    this._show = show
    Object.keys(this._levelLayers).forEach((key) => {
      this._levelLayers[key].show = show
    })
  }

  /**
   * Returns the visibility flag for this feature grid layer.
   * @returns Visibility flag.
   */
  get show(): boolean {
    return this._show
  }

  /**
   * Returns the token for this feature grid layer.
   * @returns Token.
   */
  get token(): string | undefined {
    return this._token
  }

  /**
   * Returns the tile width for this feature grid layer.
   * @returns Tile width.
   */
  get tileWidth(): number {
    if (!this.ready) {
      throw new Cesium.DeveloperError(
        'tileWidth must not be called before the imagery provider is ready.'
      )
    }
    return this._tileWidth
  }

  /**
   * Returns the tile height for this feature grid layer.
   * @returns Tile height.
   */
  get tileHeight(): number {
    if (!this.ready) {
      throw new Cesium.DeveloperError(
        'tileHeight must not be called before the imagery provider is ready.'
      )
    }
    return this._tileHeight
  }

  /**
   * Returns the maximum level for this feature grid layer.
   * @returns Maximum level.
   */
  get maximumLevel(): number {
    if (!this.ready) {
      throw new Cesium.DeveloperError(
        'maximumLevel must not be called before the imagery provider is ready.'
      )
    }
    return this._maximumLevel
  }

  /**
   * Returns the minimum level for this feature grid layer.
   * @returns Minimum level.
   */
  get minimumLevel(): number {
    if (!this.ready) {
      throw new Cesium.DeveloperError(
        'minimumLevel must not be called before the imagery provider is ready.'
      )
    }
    return 0
  }

  /**
   * Returns the tiling scheme for this feature grid layer.
   * @returns Tiling scheme.
   */
  get tilingScheme(): import('cesium').TilingScheme {
    if (!this.ready) {
      throw new Cesium.DeveloperError(
        'tilingScheme must not be called before the imagery provider is ready.'
      )
    }
    return this._tilingScheme
  }

  /**
   * Returns the rectangle for this feature grid layer.
   * @returns Rectangle.
   */
  get rectangle(): import('cesium').Rectangle {
    if (!this.ready) {
      throw new Cesium.DeveloperError(
        'rectangle must not be called before the imagery provider is ready.'
      )
    }
    return this._rectangle
  }

  /**
   * Returns the ready for this feature grid layer.
   * @returns Ready.
   */
  get ready(): boolean {
    return !!this._url
  }

  /**
   * Returns the credit for this feature grid layer.
   * @returns Credit.
   */
  get credit(): import('cesium').Credit | undefined {
    return this._credit
  }

  /**
   * Returns the has alpha channel for this feature grid layer.
   * @returns Has alpha channel.
   */
  get hasAlphaChannel(): boolean {
    return true
  }

  /**
   * Attaches the underlying objects to their parent and updates the lifecycle state.
   * @param viewer Owning viewer.
   */
  _onAdd(viewer: Viewer): void {
    this._viewer = viewer
    this._imageryLayer = this._viewer.imageryLayers.addImageryProvider(
      this as unknown as C.ImageryProvider
    )
    Object.keys(this._levelLayers).forEach((key) => {
      this._viewer.addLayer(this._levelLayers[key])
    })
    this._state = State.ADDED
  }

  /**
   * Detaches the underlying objects and updates the lifecycle state.
   */
  _onRemove(): void {
    this._imageryLayer && this._viewer.imageryLayers.remove(this._imageryLayer)
    Object.keys(this._levelLayers).forEach((key) => {
      this._viewer.removeLayer(this._levelLayers[key])
    })
    this._state = State.REMOVED
  }

  /**
   * Retrieves tile credits for FeatureGridLayer.
   * @param x Horizontal coordinate.
   * @param y Vertical coordinate.
   * @param level Tile zoom level.
   */
  getTileCredits(x: number, y: number, level: number): void {}

  /**
   * Requests the image for a tile at the specified zoom level.
   * @param x Horizontal coordinate.
   * @param y Vertical coordinate.
   * @param level Tile zoom level.
   * @param request Cesium request control.
   * @returns Imagery.
   */
  requestImage(x: number, y: number, level: number, request?: C.Request) {
    let layer = this._levelLayers[String(level)]
    let rectangle = this._tilingScheme.tileXYToRectangle(x, y, level)
    if (
      this._viewer &&
      rectangle &&
      layer &&
      Cesium.Rectangle.intersection(rectangle, this._viewer.viewBounds)
    ) {
      Cesium.Resource.fetchJson({
        url: this._url,
        queryParameters: {
          minX: Cesium.Math.toDegrees(rectangle.west),
          minY: Cesium.Math.toDegrees(rectangle.south),
          maxX: Cesium.Math.toDegrees(rectangle.east),
          maxY: Cesium.Math.toDegrees(rectangle.north),
          count: this._options.count,
        },
      })?.then((res) => {
        let dataList = res
        if (this._options.dataProperty) {
          dataList = res[this._options.dataProperty]
        }
        if (dataList && dataList.length) {
          for (let i = level + 3; i < this._maximumLevel; i++) {
            this._levelLayers[String(i)] && this._levelLayers[String(i)].clear()
          }
          dataList.forEach((item: any) => {
            let overlay = this._options.callback(item)
            overlay && layer.addOverlay(overlay)
          })
        }
      })
    }
    return this._imagery
  }

  /**
   * Clears the feature grid layer.
   */
  clear(): void {
    Object.keys(this._levelLayers).forEach((key) => {
      this._levelLayers[key].clear()
    })
    this._state = State.CLEARED
  }
}

Layer.registerType('feature_grid')

export default FeatureGridLayer
