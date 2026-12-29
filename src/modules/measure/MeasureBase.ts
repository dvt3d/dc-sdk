/**
 * @Author : Caven Chen
 */

import type Viewer from '../viewer/Viewer'
import type Measure from './Measure'
import { Cesium } from '../../libs'

/** MeasureBase manages measure base state and operations. */
class MeasureBase {
  /** Viewer that owns the current session. */
  _viewer!: Viewer

  /** Layer associated with the current operation. */
  _layer: any

  /** Start label used by MeasureBase. */
  _startLabel: any

  /** Result label used by MeasureBase. */
  _resultLabel: any

  /** Configuration applied to the current session. */
  _options: Record<string, any>

  /**
   * Initializes MeasureBase with its Cesium Entity instance.
   */
  constructor() {
    this._layer = undefined
    this._startLabel = new Cesium.Entity({
      label: {
        text: '开始',
        font: '12px',
        pixelOffset: new Cesium.Cartesian2(0, -15),
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
        showBackground: true,
      },
    })
    this._resultLabel = new Cesium.Entity({
      label: {
        font: '12px',
        pixelOffset: new Cesium.Cartesian2(0, -15),
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
        showBackground: true,
      },
    })
    this._options = {}
  }

  /**
   * Retrieves sampled height for MeasureBase.
   * @param positions Ordered vertex positions.
   * @param includeModel Include model.
   * @returns The sampled height above the ellipsoid in meters.
   */
  _getSampledHeight(
    positions: import('cesium').Cartesian3[],
    includeModel: boolean = false
  ) {
    let terrainPromise =
      this._viewer.terrainProvider &&
      !(this._viewer.terrainProvider instanceof Cesium.EllipsoidTerrainProvider)
        ? Cesium.sampleTerrainMostDetailed(
            this._viewer.terrainProvider,
            positions.map((item: any) =>
              Cesium.Cartographic.fromCartesian(item)
            )
          )
        : Promise.resolve(
            positions.map((item: any) =>
              Cesium.Cartographic.fromCartesian(item)
            )
          )

    let modelPromise =
      this._viewer.scene.clampToHeightSupported && includeModel
        ? this._viewer.scene.clampToHeightMostDetailed(
            positions,
            this._layer.entities.values
          )
        : Promise.resolve(positions)

    return Promise.all([terrainPromise, modelPromise])
  }

  /**
   * Finalizes the geometry when the drawing session ends.
   * @param delegate Underlying Cesium object.
   */
  _onDrawStop(delegate: import('cesium').Entity): void {}

  /**
   * Updates the measurement from the current control points.
   * @param positions Ordered vertex positions.
   */
  _onCalc(positions: import('cesium').Cartesian3[]): void {}

  /**
   * Initializes the resources required for a new session.
   * @param measure Measurement tool that owns this interaction.
   * @param options Configuration options.
   */
  _startHook(
    measure: Pick<Measure, 'viewer' | 'layer'>,
    options: Record<string, any>
  ): void {
    this._viewer = measure.viewer
    this._layer = measure.layer
    this._options = options
    this._options.onDrawStop = this._onDrawStop.bind(this)
    this._options.onCalc = this._onCalc.bind(this)
    this._layer.entities.add(this._startLabel)
    this._layer.entities.add(this._resultLabel)
  }

  /**
   * Starts the measure base.
   * @param measure Measurement tool that owns this interaction.
   * @param options Configuration options.
   * @returns This instance for chaining.
   */
  start(
    measure: Pick<Measure, 'viewer' | 'layer'>,
    options: Record<string, any>
  ): this {
    return this
  }
}

export default MeasureBase
