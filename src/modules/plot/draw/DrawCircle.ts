/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import { Cesium } from '../../../libs'
import { PlotEventType } from '../../event'
import { Transform } from '../../transform'
import { Circle } from '../../overlay'
import Draw from './Draw'

const DEF_STYLE = {
  material: Cesium.Color.YELLOW.withAlpha(0.6),
  fill: true,
}

/** Collects control points to draw circle. */
class DrawCircle extends Draw {
  /** Max anchor size used by DrawCircle. */
  _maxAnchorSize: number

  /** Radius used by DrawCircle. */
  _radius: number

  /**
   * Initializes DrawCircle.
   * @param style Rendering options.
   */
  constructor(style: Record<string, any>) {
    super()
    this._maxAnchorSize = 2
    this._radius = 0
    this._style = {
      ...DEF_STYLE,
      ...style,
    }
  }

  /**
   * Prepares the renderable geometry and appearance before the overlay enters its layer.
   */
  _mountedHook(): void {
    this.drawTool.tooltipMess = '单击选择点位'
    this._delegate = new Cesium.Entity({
      polygon: {
        ...this._style,
        hierarchy: new Cesium.CallbackProperty(() => {
          if (this._positions.length > 1) {
            this._radius = Cesium.Cartesian3.distance(
              this._positions[0],
              this._positions[1]
            )
            if (this._radius <= 0) {
              return null
            }
            let cep = Cesium.EllipseGeometryLibrary.computeEllipsePositions(
              {
                center: this._positions[0],
                semiMajorAxis: this._radius,
                semiMinorAxis: this._radius,
                rotation: 0,
                granularity: 0.005,
              },
              false,
              true
            )
            let pnts = Cesium.Cartesian3.unpackArray(cep.outerPositions)
            pnts.push(pnts[0])
            return new Cesium.PolygonHierarchy(pnts)
          } else {
            return null
          }
        }, false),
      },
    })
    this._layer.entities.add(this._delegate)
  }

  /**
   * Cleans up the active session when it stops.
   */
  _stoppedHook(): void {
    let circle = null
    if (this._positions.length) {
      circle = new Circle(
        Transform.transformCartesianToWGS84(this._positions[0]),
        this._radius
      ).setStyle(this._style)
    }
    this._options.onDrawStop && this._options.onDrawStop(circle)
  }

  /**
   * Processes the next control point supplied by the drawing tool.
   * @param position Geographic position.
   */
  _onDrawAnchor(position: C.Cartesian3): void {
    let len = this._positions.length
    this._positions.push(position)
    this.drawTool.fire(PlotEventType.CREATE_ANCHOR, {
      position,
      isCenter: len === 1,
    })
    if (len >= this._maxAnchorSize) {
      this._positions.pop()
      this.drawTool.fire(PlotEventType.DRAW_STOP)
    }
  }
}

export default DrawCircle
