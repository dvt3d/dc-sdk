/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import { Cesium } from '../../../libs'
import { PlotEventType } from '../../event'
import { Transform } from '../../transform'
import { Point } from '../../overlay'
import Draw from './Draw'

const DEF_STYLE = {
  pixelSize: 10,
  outlineColor: Cesium.Color.BLUE,
  outlineWidth: 5,
}

/** Collects control points to draw point. */
class DrawPoint extends Draw {
  /** Current location of the object. */
  _position: any

  /**
   * Initializes DrawPoint.
   * @param style Rendering options.
   */
  constructor(style: Record<string, any>) {
    super()
    this._position = Cesium.Cartesian3.ZERO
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
      position: new Cesium.CallbackPositionProperty(() => {
        return this._position
      }, false),
      point: {
        ...this._style,
      },
    })
    this._layer.entities.add(this._delegate)
  }

  /**
   * Cleans up the active session when it stops.
   */
  _stoppedHook(): void {
    let point = null
    if (this._position) {
      point = new Point(
        Transform.transformCartesianToWGS84(this._position)
      ).setStyle(this._style)
    }
    this._options.onDrawStop && this._options.onDrawStop(point)
  }

  /**
   * Processes the next control point supplied by the drawing tool.
   * @param position Geographic position.
   */
  _onDrawAnchor(position: C.Cartesian3): void {
    this._position = position
    this.drawTool.fire(PlotEventType.DRAW_STOP, position)
  }

  /**
   * Refreshes the preview as the active control point moves.
   * @param position Geographic position.
   */
  _onAnchorMoving(position: C.Cartesian3): void {
    this._position = position
  }
}

export default DrawPoint
