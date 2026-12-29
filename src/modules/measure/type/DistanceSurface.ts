/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import type Measure from '../Measure'
import { Cesium } from '../../../libs'
import DrawPolyline from '../draw/DrawPolyline'
import EditPolyline from '../edit/EditPolyline'
import MeasureBase from '../MeasureBase'

/** DistanceSurface specializes MeasureBase for distance surface. */
class DistanceSurface extends MeasureBase {
  /** Max anchor size used by DistanceSurface. */
  _maxAnchorSize: number

  /**
   * Initializes DistanceSurface.
   */
  constructor() {
    super()
    this._maxAnchorSize = 9999
  }

  /**
   * Interpolates between the endpoints using the supplied fraction.
   * @param start Start.
   * @param end End.
   * @param num Num.
   * @returns Lerp positions.
   */
  _lerp(
    start: import('cesium').Cartesian3,
    end: import('cesium').Cartesian3,
    num: number = 5
  ) {
    let lerpPositions = []
    let c1 = Cesium.Cartographic.fromCartesian(start)
    let c2 = Cesium.Cartographic.fromCartesian(end)
    for (let i = 0; i < num; i++) {
      let lng = Cesium.Math.lerp(c1.longitude, c2.longitude, i / num)
      let lat = Cesium.Math.lerp(c1.latitude, c2.latitude, i / num)
      let alt = c1.height - (c1.height - c2.height) * (i / num)
      lerpPositions.push(Cesium.Cartesian3.fromRadians(lng, lat, alt))
    }
    return lerpPositions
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
      let lerpPositions = [positions[0]]
      this._resultLabel.position = positions[positions.length - 1]
      for (let i = 0; i < positions.length - 1; i++) {
        lerpPositions = lerpPositions.concat(
          this._lerp(positions[i], positions[i + 1], this._options.lerpNum)
        )
      }
      lerpPositions.push(positions[positions.length - 1])
      this._getSampledHeight(lerpPositions)
        .then(([updatedCartographics, updatedCartesians]) => {
          return updatedCartographics.map((item: any, index: number) =>
            Cesium.Cartesian3.fromDegrees(
              Cesium.Math.toDegrees(item.longitude),
              Cesium.Math.toDegrees(item.latitude),
              Math.max(
                item.height || 0,
                updatedCartesians[index]
                  ? Cesium.Cartographic.fromCartesian(updatedCartesians[index])
                      .height
                  : 0
              )
            )
          )
        })
        .then((positions) => {
          let sum = 0
          for (let i = 0; i < positions.length - 1; i++) {
            let s = Cesium.Cartesian3.distance(positions[i], positions[i + 1])
            sum += s
          }
          this._resultLabel.label.text =
            sum > 1000
              ? `距离：${(sum / 1000).toFixed(2)} 公里`
              : `距离：${sum.toFixed(2)} 米`
        })
    }
  }

  /**
   * Starts the distance surface.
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
      clampToGround: true,
    }).start(measure, {
      ...this._options,
      ...{ maxAnchorSize: this._maxAnchorSize },
    })
    return this
  }
}

export default DistanceSurface
