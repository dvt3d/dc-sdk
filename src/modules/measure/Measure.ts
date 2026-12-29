/**
 * @Author : Caven Chen
 */

import type Viewer from '../viewer/Viewer'
import { Cesium } from '../../libs'
import Angle from './type/Angle'
import Area from './type/Area'
import AreaHeight from './type/AreaHeight'
import AreaSurface from './type/AreaSurface'
import Distance from './type/Distance'
import DistanceSurface from './type/DistanceSurface'
import Heading from './type/Heading'
import Height from './type/Height'
import TriangleHeight from './type/TriangleHeight'
import MeasureType from './MeasureType'

/** Measure manages measure state and operations. */
class Measure {
  /** Viewer that owns the current session. */
  _viewer!: Viewer

  /** Layer associated with the current operation. */
  _layer: import('cesium').CustomDataSource

  /**
   * Initializes Measure with its Cesium CustomDataSource instance.
   * @param viewer Owning viewer.
   */
  constructor(viewer: Viewer) {
    if (!viewer) {
      throw Error('missing viewer param')
    }
    this._viewer = viewer
    this._layer = new Cesium.CustomDataSource('measure-layer')
    this._viewer.dataSources.add(this._layer)
  }

  /**
   * Returns the owning viewer for this measure.
   * @returns Owning viewer.
   */
  get viewer(): Viewer {
    return this._viewer
  }

  /**
   * Returns the target layer for this measure.
   * @returns Target layer.
   */
  get layer(): import('cesium').CustomDataSource {
    return this._layer
  }

  /**
   * Starts an interactive angle measurement.
   * @param options Configuration options.
   * @returns This instance for chaining.
   */
  angle(options: Record<string, any> = {}): this {
    new Angle().start(this, options)
    return this
  }

  /**
   * Starts an interactive area measurement.
   * @param options Configuration options.
   * @returns This instance for chaining.
   */
  area(options: Record<string, any> = {}): this {
    new Area().start(this, options)
    return this
  }

  /**
   * Starts an interactive area height measurement.
   * @param options Configuration options.
   * @returns This instance for chaining.
   */
  areaHeight(options: Record<string, any> = {}): this {
    new AreaHeight().start(this, options)
    return this
  }

  /**
   * Starts an interactive area surface measurement.
   * @param options Configuration options.
   * @returns This instance for chaining.
   */
  areaSurface(options: Record<string, any> = {}): this {
    new AreaSurface().start(this, options)
    return this
  }

  /**
   * Starts an interactive distance measurement.
   * @param options Configuration options.
   * @returns This instance for chaining.
   */
  distance(options: Record<string, any> = {}): this {
    new Distance().start(this, options)
    return this
  }

  /**
   * Starts an interactive distance surface measurement.
   * @param options Configuration options.
   * @returns This instance for chaining.
   */
  distanceSurface(options: Record<string, any> = {}): this {
    new DistanceSurface().start(this, options)
    return this
  }

  /**
   * Starts an interactive heading measurement.
   * @param options Configuration options.
   * @returns This instance for chaining.
   */
  heading(options: Record<string, any> = {}): this {
    new Heading().start(this, options)
    return this
  }

  /**
   * Starts an interactive height measurement.
   * @param options Configuration options.
   * @returns This instance for chaining.
   */
  height(options: Record<string, any> = {}): this {
    new Height().start(this, options)
    return this
  }

  /**
   * Starts an interactive triangle height measurement.
   * @param options Configuration options.
   * @returns This instance for chaining.
   */
  triangleHeight(options: Record<string, any> = {}): this {
    new TriangleHeight().start(this, options)
    return this
  }

  /**
   * Activates the measure.
   * @param type Registered type identifier.
   * @param options Configuration options.
   * @returns This instance for chaining.
   */
  activate(type: string, options: Record<string, any>): this {
    switch (type) {
      case MeasureType.ANGLE:
        this.angle(options)
        break
      case MeasureType.AREA:
        this.area(options)
        break
      case MeasureType.AREA_HEIGHT:
        this.areaHeight(options)
        break
      case MeasureType.AREA_SURFACE:
        this.areaSurface(options)
        break
      case MeasureType.DISTANCE:
        this.distance(options)
        break
      case MeasureType.DISTANCE_SURFACE:
        this.distanceSurface(options)
        break
      case MeasureType.HEADING:
        this.heading(options)
        break
      case MeasureType.HEIGHT:
        this.height(options)
        break
      case MeasureType.TRIANGLE_HEIGHT:
        this.triangleHeight(options)
        break
      default:
        break
    }
    return this
  }

  /**
   * Deactivates the measure.
   * @returns This instance for chaining.
   */
  deactivate(): this {
    this._layer.entities.removeAll()
    this._viewer.drawTool.tooltipMess = ''
    this._viewer.drawTool.deactivate()
    this._viewer.editTool.tooltipMess = ''
    this._viewer.editTool.deactivate()
    return this
  }
}

export default Measure
