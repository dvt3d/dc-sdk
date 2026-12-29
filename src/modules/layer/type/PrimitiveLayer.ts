/**
 * @Author : Caven Chen
 */

import { Cesium } from '../../../libs'
import State from '../../state/State'
import Layer from '../Layer'

/**
 * Maintains separate point, billboard, label, polyline and cloud collections.
 */
class PrimitiveLayer extends Layer<import('cesium').PrimitiveCollection> {
  /** Points used by PrimitiveLayer. */
  _points: import('cesium').PointPrimitiveCollection

  /** Labels used by PrimitiveLayer. */
  _labels: import('cesium').LabelCollection

  /** Billboards used by PrimitiveLayer. */
  _billboards: import('cesium').BillboardCollection

  /** Polylines used by PrimitiveLayer. */
  _polylines: import('cesium').PolylineCollection

  /** Clouds used by PrimitiveLayer. */
  _clouds: import('cesium').CloudCollection

  /**
   * Initializes PrimitiveLayer with its Cesium PrimitiveCollection instance.
   * @param id Application identifier.
   */
  constructor(id?: string) {
    super(id)
    this._delegate = new Cesium.PrimitiveCollection()
    this._points = this._delegate.add(new Cesium.PointPrimitiveCollection())
    this._labels = this._delegate.add(new Cesium.LabelCollection())
    this._billboards = this._delegate.add(new Cesium.BillboardCollection())
    this._polylines = this._delegate.add(new Cesium.PolylineCollection())
    this._clouds = this._delegate.add(new Cesium.CloudCollection())
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this primitive layer.
   * @returns Registered type identifier.
   */
  get type(): string {
    return Layer.getLayerType('primitive')
  }

  /**
   * Returns the points for this primitive layer.
   * @returns Points.
   */
  get points(): import('cesium').PointPrimitiveCollection {
    return this._points
  }

  /**
   * Returns the labels for this primitive layer.
   * @returns Labels.
   */
  get labels(): import('cesium').LabelCollection {
    return this._labels
  }

  /**
   * Returns the billboards for this primitive layer.
   * @returns Billboards.
   */
  get billboards(): import('cesium').BillboardCollection {
    return this._billboards
  }

  /**
   * Returns the polylines for this primitive layer.
   * @returns Polylines.
   */
  get polylines(): import('cesium').PolylineCollection {
    return this._polylines
  }

  /**
   * Returns the clouds for this primitive layer.
   * @returns Clouds.
   */
  get clouds(): import('cesium').CloudCollection {
    return this._clouds
  }

  /**
   * Clears the primitive layer.
   * @returns This instance for chaining.
   */
  clear(): this {
    this._detachOverlays()
    this._delegate && this._delegate.removeAll()
    this._points = this._delegate.add(new Cesium.PointPrimitiveCollection())
    this._labels = this._delegate.add(new Cesium.LabelCollection())
    this._billboards = this._delegate.add(new Cesium.BillboardCollection())
    this._polylines = this._delegate.add(new Cesium.PolylineCollection())
    this._clouds = this._delegate.add(new Cesium.CloudCollection())
    this._state = State.CLEARED
    return this
  }
}

Layer.registerType('primitive')

export default PrimitiveLayer
