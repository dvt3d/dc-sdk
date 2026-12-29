/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import { Cesium } from '../../../libs'
import { PlotEventType } from '../../event'
import Draw from './Draw'

/** Collects control points to draw polyline. */
class DrawPolyline extends Draw {
  /**
   * Initializes DrawPolyline.
   * @param style Rendering options.
   */
  constructor(style: Record<string, any>) {
    super(style)
  }

  /**
   * Prepares the renderable geometry and appearance before the overlay enters its layer.
   */
  _mountedHook(): void {
    this.drawTool.tooltipMess = '左击选择点位,右击结束'
    this._delegate = new Cesium.Entity({
      polyline: {
        ...this._style,
        positions: new Cesium.CallbackProperty(() => {
          return this._positions
        }, false),
      },
    })
    this._layer.entities.add(this._delegate)
  }

  /**
   * Processes the next control point supplied by the drawing tool.
   * @param position Geographic position.
   */
  _onDrawAnchor(position: C.Cartesian3): void {
    let len = this._positions.length
    this._positions.push(position)
    if (len > 0) {
      this.drawTool.fire(PlotEventType.CREATE_ANCHOR, { position })
    }
    if (len >= this._options.maxAnchorSize) {
      this._positions.pop()
      this.drawTool.fire(PlotEventType.DRAW_STOP, position)
    }
  }
}

export default DrawPolyline
