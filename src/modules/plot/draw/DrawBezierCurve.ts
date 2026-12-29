/**
 * DrawBezierCurve - Bézier drawing tool
 * @Author : zisahng520
 */

import type * as C from 'cesium'
import { Cesium } from '../../../libs'
import Draw from './Draw'
import { PlotEventType } from '../../event'
import { Transform } from '../../transform'
import { BezierCurve } from '../../overlay'

const DEF_STYLE = {
  width: 3,
  material: Cesium.Color.CYAN,
  clampToGround: true,
}

/** Collects control points to draw bezier curve. */
class DrawBezierCurve extends Draw {
  /** Min anchor size used by DrawBezierCurve. */
  _minAnchorSize: any

  /** Curve type used by DrawBezierCurve. */
  _curveType: string

  /** Resolution used by DrawBezierCurve. */
  _resolution: number

  /** Show control points used by DrawBezierCurve. */
  _showControlPoints: boolean

  /** Preview curve used by DrawBezierCurve. */
  _previewCurve: BezierCurve

  /** Control points entity used by DrawBezierCurve. */
  _controlPointsEntity: any

  /** Temp control points used by DrawBezierCurve. */
  _tempControlPoints: any

  /**
   * Initializes DrawBezierCurve.
   * @param style Rendering options.
   * @param options Configuration options.
   */
  constructor(style: Record<string, any>, options: Record<string, any> = {}) {
    super()
    this._minAnchorSize = options.minPoints || 2
    this._curveType = options.curveType || 'spline'
    this._resolution = options.resolution || 100
    this._showControlPoints = (options.showControlPoints || false) !== false

    this._style = {
      ...DEF_STYLE,
      ...style,
    }

    this._previewCurve = new BezierCurve([], {
      curveType: this._curveType,
      resolution: this._resolution,
      showControlPoints: this._showControlPoints,
    })
  }

  /**
   * Prepares the renderable geometry and appearance before the overlay enters its layer.
   */
  _mountedHook(): void {
    this.drawTool.tooltipMess = '单击添加控制点，右击完成绘制'

    this._delegate = new Cesium.Entity({
      polyline: {
        ...this._style,
        positions: new Cesium.CallbackProperty(() => {
          if (this._positions.length >= this._minAnchorSize) {
            const wgs84Positions =
              Transform.transformCartesianArrayToWGS84Array(this._positions)
            this._previewCurve.positions = wgs84Positions
            return this._previewCurve._calculateBezierPoints()
          }
          return this._positions
        }, false),
      },
    })

    this._layer.entities.add(this._delegate)
    this._createControlPointsPreview()
  }

  /**
   * Creates control points preview for DrawBezierCurve.
   */
  _createControlPointsPreview(): void {
    if (!this._showControlPoints) return

    this._controlPointsEntity = new Cesium.Entity({
      point: {
        pixelSize: 0,
      },
    })

    this._controlPointsEntity.position = new Cesium.CallbackProperty(() => {
      return (
        this._positions[this._positions.length - 1] || new Cesium.Cartesian3()
      )
    }, false)

    this._layer.entities.add(this._controlPointsEntity)
  }

  /**
   * Cleans up the active session when it stops.
   */
  _stoppedHook(): void {
    let bezierCurve = null
    if (this._positions.length >= this._minAnchorSize) {
      const wgs84Positions = Transform.transformCartesianArrayToWGS84Array(
        this._positions
      )
      bezierCurve = new BezierCurve(wgs84Positions, {
        curveType: this._curveType,
        resolution: this._resolution,
        showControlPoints: this._showControlPoints,
      }).setStyle(this._style)
    }
    this._options.onDrawStop && this._options.onDrawStop(bezierCurve)
  }

  /**
   * Processes the next control point supplied by the drawing tool.
   * @param position Geographic position.
   */
  _onDrawAnchor(position: C.Cartesian3): void {
    this._positions.push(position)
    this.drawTool.fire(PlotEventType.CREATE_ANCHOR, { position })

    if (this._showControlPoints) {
      const controlPoint = this._layer.entities.add({
        position: position,
        point: {
          pixelSize: 8,
          color: Cesium.Color.YELLOW,
          outlineColor: Cesium.Color.BLACK,
          outlineWidth: 2,
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
        },
        label: {
          text: `C${this._positions.length - 1}`,
          font: '12pt sans-serif',
          pixelOffset: new Cesium.Cartesian2(0, -25),
          fillColor: Cesium.Color.WHITE,
          outlineColor: Cesium.Color.BLACK,
          outlineWidth: 1,
          style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        },
      })

      if (!this._tempControlPoints) {
        this._tempControlPoints = []
      }
      this._tempControlPoints.push(controlPoint)
    }

    if (this._positions.length < this._minAnchorSize) {
      this.drawTool.tooltipMess = `还需要 ${
        this._minAnchorSize - this._positions.length
      } 个控制点`
    } else {
      this.drawTool.tooltipMess = '继续添加控制点或右击完成'
    }
  }

  /**
   * Handles draw right events for DrawBezierCurve.
   * @param position Geographic position.
   */
  _onDrawRight(position: C.Cartesian3): void {
    if (this._positions.length >= this._minAnchorSize) {
      this.drawTool.fire(PlotEventType.DRAW_STOP)
    }
  }

  /**
   * Releases temporary DrawBezierCurve resources when editing ends.
   */
  _cleanup(): void {
    if (this._tempControlPoints) {
      this._tempControlPoints.forEach((point: any) => {
        this._layer.entities.remove(point)
      })
      this._tempControlPoints = []
    }
  }

  /**
   * Configures curve type for DrawBezierCurve.
   * @param type Registered type identifier.
   */
  setCurveType(type: string): void {
    this._curveType = type
    if (this._previewCurve) {
      this._previewCurve.setCurveType(type)
    }
  }

  /**
   * Configures resolution for DrawBezierCurve.
   * @param resolution Resolution.
   */
  setResolution(resolution: number): void {
    this._resolution = resolution
    if (this._previewCurve) {
      this._previewCurve.setResolution(resolution)
    }
  }
}

export default DrawBezierCurve
