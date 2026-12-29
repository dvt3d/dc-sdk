/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import type Measure from '../Measure'
import { Cesium } from '../../../libs'
import { area } from '../../math'
import DrawPolygon from '../draw/DrawPolygon'
import EditPolygon from '../edit/EditPolygon'
import MeasureBase from '../MeasureBase'

/** Area specializes MeasureBase for area. */
class Area extends MeasureBase {
  /**
   * Initializes Area.
   */
  constructor() {
    super()
  }

  /**
   * Finalizes the geometry when the drawing session ends.
   * @param entity Source Cesium entity.
   */
  _onDrawStop(entity: C.Entity): void {
    new EditPolygon(entity).start(
      {
        viewer: this._viewer,
        layer: this._layer,
      },
      this._options
    )
  }

  /**
   * Updates the measurement from the current control points.
   * @param positions Ordered vertex positions.
   */
  _onCalc(positions: import('cesium').Cartesian3[]): void {
    if (positions.length > 2) {
      this._resultLabel.position =
        Cesium.BoundingSphere.fromPoints(positions)?.center
      this._resultLabel.label.text = `面积：${area(positions).toFixed(
        2
      )} 平方米`
    }
  }

  /**
   * Starts the area.
   * @param measure Measurement tool that owns this interaction.
   * @param options Configuration options.
   * @returns This instance for chaining.
   */
  start(
    measure: Pick<Measure, 'viewer' | 'layer'>,
    options: Record<string, any>
  ): this {
    this._startHook(measure, options)
    new DrawPolygon({
      material: options.material || Cesium.Color.YELLOW.withAlpha(0.6),
      perPositionHeight: true,
    }).start(measure, this._options)
    return this
  }
}

export default Area
