/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import { Cesium } from '../../../libs'
import Draw from './Draw'
import { PlotEventType } from '../../event'
import { Transform } from '../../transform'
import { Billboard } from '../../overlay'
import IMG_CIRCLE_RED from '../../images/circle_red.png'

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
      image: IMG_CIRCLE_RED,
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
      billboard: {
        ...this._style,
      },
    })
    this._layer.entities.add(this._delegate)
  }

  /**
   * Cleans up the active session when it stops.
   */
  _stoppedHook(): void {
    let billboard = null
    if (this._position) {
      billboard = new Billboard(
        Transform.transformCartesianToWGS84(this._position),
        this._style.image
      ).setStyle(this._style)
    }
    this._options.onDrawStop && this._options.onDrawStop(billboard)
  }

  /**
   * Processes the next control point supplied by the drawing tool.
   * @param position Geographic position.
   */
  _onDrawAnchor(position: C.Cartesian3): void {
    this._position = position
    this.drawTool.fire(PlotEventType.DRAW_STOP)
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
