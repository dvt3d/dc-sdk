/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import type Measure from '../Measure'
import { Cesium } from '../../../libs'
import DrawPolygon from '../draw/DrawPolygon'
import EditPolygon from '../edit/EditPolygon'
import MeasureBase from '../MeasureBase'

/** AreaHeight specializes MeasureBase for area height. */
class AreaHeight extends MeasureBase {
  /**
   * Initializes AreaHeight.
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
   * Updates the measurement from the current control points.
   * @param positions Ordered vertex positions.
   */
  _onCalc(positions: import('cesium').Cartesian3[]): void {
    if (positions.length > 2) {
      let lerpPositions = this._lerp(
        Cesium.Rectangle.fromCartesianArray(positions),
        this._options.lerpNum
      )

      this._getSampledHeight(lerpPositions, true)
        .then(([updatedCartographics, updatedCartesians]) => {
          return updatedCartographics.map((item: any, index: number) => {
            return {
              lng: item.longitude,
              lat: item.latitude,
              alt: Math.max(
                item.height || 0,
                updatedCartesians[index]
                  ? Cesium.Cartographic.fromCartesian(updatedCartesians[index])
                      .height
                  : 0
              ),
            }
          })
        })
        .then((positions) => {
          const position = positions.reduce((highest, item) =>
            item.alt > highest.alt ? item : highest
          )
          const max = position.alt
          if (position) {
            this._resultLabel.position = Cesium.Cartesian3.fromRadians(
              position.lng,
              position.lat,
              position.alt
            )
            this._resultLabel.label.text = `高度：${max.toFixed(2)} 米`
          }
        })
    }
  }

  /**
   * Starts the area height.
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

export default AreaHeight
