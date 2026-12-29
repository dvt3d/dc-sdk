/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import { Cesium } from '../../libs'
const { ImageryLayer } = Cesium

/** Groups providers and the live imagery layers created from them. */
interface BaseLayerEntry {
  id: string | number
  layers: Array<C.ImageryProvider | Promise<C.ImageryProvider>>
  options: ConstructorParameters<typeof C.ImageryLayer>[1]
  cache: C.ImageryLayer[]
}

/** Switches the active group of imagery providers on a Cesium globe. */
class BaseLayerPicker {
  /** Globe used by BaseLayerPicker. */
  _globe: C.Globe

  /** Imagery layers used by BaseLayerPicker. */
  _imageryLayers: BaseLayerEntry[]

  /** Selected imagery layer used by BaseLayerPicker. */
  _selectedImageryLayer: BaseLayerEntry | undefined

  /** Count used by BaseLayerPicker. */
  _count: number

  /**
   * Initializes BaseLayerPicker.
   * @param options Configuration options.
   */
  constructor(options: { globe: C.Globe }) {
    if (!options.globe) {
      throw new Error('globe is required')
    }
    this._globe = options.globe
    this._imageryLayers = []
    this._selectedImageryLayer = undefined
    this._count = 0
  }

  /**
   * Updates the selected imagery layer for this base layer picker.
   * @param imageryLayer Imagery layer.
   */
  set selectedImageryLayer(imageryLayer: BaseLayerEntry) {
    if (!imageryLayer || !imageryLayer.layers) {
      throw new Error('imagery format error')
    }

    if (
      this._selectedImageryLayer &&
      imageryLayer.id === this._selectedImageryLayer.id
    ) {
      return
    }

    if (
      this._selectedImageryLayer &&
      imageryLayer.id !== this._selectedImageryLayer.id
    ) {
      for (let i = 0; i < this._selectedImageryLayer.cache.length; i++) {
        this._globe.imageryLayers.remove(this._selectedImageryLayer.cache[i])
      }
      imageryLayer.cache = []
    }

    for (let i = imageryLayer.layers.length - 1; i >= 0; i--) {
      let layer = imageryLayer.layers[i]
      let imagery = ImageryLayer.fromProviderAsync(
        Promise.resolve(layer),
        imageryLayer.options
      )
      layer && this._globe.imageryLayers.add(imagery, 0)
      imageryLayer.cache.push(imagery)
    }
    this._selectedImageryLayer = imageryLayer
  }

  /**
   * Returns the selected imagery layer for this base layer picker.
   * @returns Selected imagery layer.
   */
  get selectedImageryLayer(): BaseLayerEntry | undefined {
    return this._selectedImageryLayer
  }

  /**
   * Adds imagery layer for BaseLayerPicker.
   * @param imageryLayer Imagery layer.
   * @param options Configuration options.
   * @returns This instance for chaining.
   */
  addImageryLayer(
    imageryLayer:
      | import('../../types').BaseLayerSource
      | import('../../types').BaseLayerSource[],
    options: Record<string, any> = {}
  ): this {
    let imageryLayers = []
    if (Array.isArray(imageryLayer)) {
      imageryLayers = imageryLayer.slice(0)
    } else {
      imageryLayers = [imageryLayer]
    }
    this._count++
    this._imageryLayers.push({
      id: `imagery-no-${this._count}`,
      layers: imageryLayers,
      cache: [],
      options,
    })
    return this
  }

  /**
   * Changes imagery layer for BaseLayerPicker.
   * @param index Index.
   * @returns This instance for chaining.
   */
  changeImageryLayer(index: number): this {
    if (
      !Number.isInteger(index) ||
      index < 0 ||
      index >= this._imageryLayers.length
    ) {
      throw new Error('index error')
    }
    this.selectedImageryLayer = this._imageryLayers[index]
    return this
  }
}

export default BaseLayerPicker
