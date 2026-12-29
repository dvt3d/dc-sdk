/**
 * @Author : Caven Chen
 */

import type Measure from '../Measure'
import { Cesium } from '../../../libs'
import DrawPolyline from '../draw/DrawPolyline'
import EditPolyline from '../edit/EditPolyline'
import MeasureBase from '../MeasureBase'

/** Angle specializes MeasureBase for angle. */
class Angle extends MeasureBase {
  /** Max anchor size used by Angle. */
  _maxAnchorSize: number

  /** Help line positions used by Angle. */
  _helpLinePositions: any

  /** Help line used by Angle. */
  _helpLine: any

  /**
   * Initializes Angle with its Cesium Entity instance.
   */
  constructor() {
    super()
    this._maxAnchorSize = 2
    this._helpLinePositions = []
    this._helpLine = new Cesium.Entity({
      polyline: {
        positions: new Cesium.CallbackProperty(() => {
          if (this._helpLinePositions.length > 1) {
            return this._helpLinePositions
          } else {
            return null
          }
        }, false),
      },
    })
  }

  /**
   * Finalizes the geometry when the drawing session ends.
   * @param delegate Underlying Cesium object.
   */
  _onDrawStop(delegate: import('cesium').Entity): void {
    new EditPolyline(delegate).start(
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
      this._resultLabel.position = positions[1]

      let up = Cesium.Ellipsoid.WGS84.geodeticSurfaceNormal(
        positions[0],
        new Cesium.Cartesian3()
      )

      let plane = Cesium.Plane.fromPointNormal(positions[0], up)

      this._helpLinePositions = [
        positions[0],
        Cesium.Plane.projectPointOntoPlane(
          plane,
          positions[1],
          new Cesium.Cartesian3()
        ),
        positions[1],
      ]

      let hegiht = Math.abs(Cesium.Plane.getPointDistance(plane, positions[1]))

      this._resultLabel.label.text = `角度：${Cesium.Math.toDegrees(
        Math.asin(
          hegiht / Cesium.Cartesian3.distance(positions[0], positions[1])
        )
      ).toFixed(2)} 度`
    }
  }

  /**
   * Starts the angle.
   * @param measure Measurement tool that owns this interaction.
   * @param options Configuration options.
   * @returns This instance for chaining.
   */
  start(
    measure: Pick<Measure, 'viewer' | 'layer'>,
    options: Record<string, any>
  ): this {
    this._startHook(measure, options)
    let helpLineMaterial = new Cesium.PolylineDashMaterialProperty({
      color: Cesium.Color.GREENYELLOW,
    })
    this._helpLine.polyline.material = helpLineMaterial
    this._helpLine.polyline.depthFailMaterial = helpLineMaterial
    this._layer.entities.add(this._helpLine)
    new DrawPolyline({
      material: options.material || Cesium.Color.YELLOW.withAlpha(0.6),
      depthFailMaterial:
        options.depthFailMaterial ||
        new Cesium.PolylineDashMaterialProperty({
          color: Cesium.Color.YELLOW.withAlpha(0.6),
        }),
      width: options.width || 2,
      clampToGround: false,
    }).start(measure, {
      ...options,
      ...{ maxAnchorSize: this._maxAnchorSize },
    })
    return this
  }
}

export default Angle
