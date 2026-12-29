/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import type Measure from '../Measure'
import { Cesium } from '../../../libs'
import { heading } from '../../math'
import DrawPolyline from '../draw/DrawPolyline'
import EditPolyline from '../edit/EditPolyline'
import MeasureBase from '../MeasureBase'

/** Heading specializes MeasureBase for heading. */
class Heading extends MeasureBase {
  /** Max anchor size used by Heading. */
  _maxAnchorSize: number

  /**
   * Initializes Heading.
   */
  constructor() {
    super()
    this._maxAnchorSize = 2
  }

  /**
   * Finalizes the geometry when the drawing session ends.
   * @param entity Source Cesium entity.
   */
  _onDrawStop(entity: C.Entity): void {
    new EditPolyline(entity).start(
      {
        viewer: this._viewer,
        layer: this._layer,
      },
      {
        ...this._options,
        ...{ maxAnchorSize: this._maxAnchorSize },
      }
    )
  }

  /**
   * Updates the measurement from the current control points.
   * @param positions Ordered vertex positions.
   */
  _onCalc(positions: import('cesium').Cartesian3[]): void {
    if (positions.length > 0) {
      this._startLabel.position = positions[0]
    }
    if (positions.length > 1) {
      this._resultLabel.position = positions[positions.length - 1]
      this._resultLabel.label.text = `偏航：${Cesium.Math.toDegrees(
        heading(positions[0], positions[1])
      ).toFixed(1)} 度`
    }
  }

  /**
   * Starts the heading.
   * @param measure Measurement tool that owns this interaction.
   * @param options Configuration options.
   * @returns This instance for chaining.
   */
  start(
    measure: Pick<Measure, 'viewer' | 'layer'>,
    options: Record<string, any>
  ): this {
    this._startHook(measure, options)
    new DrawPolyline({
      material: options.material || Cesium.Color.YELLOW.withAlpha(0.6),
      depthFailMaterial:
        options.depthFailMaterial ||
        new Cesium.PolylineDashMaterialProperty({
          color: Cesium.Color.YELLOW.withAlpha(0.6),
        }),
      width: options.width || 2,
    }).start(measure, {
      ...this._options,
      ...{ maxAnchorSize: this._maxAnchorSize },
    })
    return this
  }
}

export default Heading
