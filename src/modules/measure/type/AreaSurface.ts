/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import type Measure from '../Measure'
import { Cesium } from '../../../libs'
import { area } from '../../math'
import EditPolygon from '../edit/EditPolygon'
import DrawPolygon from '../draw/DrawPolygon'
import MeasureBase from '../MeasureBase'

/** AreaSurface specializes MeasureBase for area surface. */
class AreaSurface extends MeasureBase {
  /**
   * Initializes AreaSurface.
   */
  constructor() {
    super()
  }

  /**
   * Interpolates between the endpoints using the supplied fraction.
   * @param rectangle Rectangle.
   * @param num Num.
   * @returns Lerp positions.
   */
  _lerp(rectangle: C.Rectangle, num: number = 4) {
    let lerpPositions = []
    for (let y = 0; y < num; ++y) {
      for (let x = 0; x < num; ++x) {
        let longitude = Cesium.Math.lerp(
          rectangle.west,
          rectangle.east,
          x / (num - 1)
        )
        let latitude = Cesium.Math.lerp(
          rectangle.south,
          rectangle.north,
          y / (num - 1)
        )
        lerpPositions.push(Cesium.Cartesian3.fromRadians(longitude, latitude))
      }
    }
    return lerpPositions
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

      let lerpPositions = this._lerp(
        Cesium.Rectangle.fromCartesianArray(positions),
        this._options.lerpNum
      )

      this._getSampledHeight(lerpPositions.concat(positions), false)
        .then(([updatedCartographics]) => {
          return updatedCartographics.map((item: any) =>
            Cesium.Cartesian3.fromDegrees(
              Cesium.Math.toDegrees(item.longitude),
              Cesium.Math.toDegrees(item.latitude),
              item.height
            )
          )
        })
        .then((positions) => {
          this._resultLabel.label.text = `面积：${area(positions).toFixed(
            2
          )} 平方米`
        })
    }
  }

  /**
   * Starts the area surface.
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
    }).start(measure, this._options)
    return this
  }
}

export default AreaSurface
