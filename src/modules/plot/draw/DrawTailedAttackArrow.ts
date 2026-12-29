/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import { Cesium } from '../../../libs'
import Draw from './Draw'
import TailedAttackArrowGraphics from '../graphics/TailedAttackArrowGraphics'
import { PlotEventType } from '../../event'
import { Transform } from '../../transform'
import { TailedAttackArrow } from '../../overlay'

const DEF_STYLE = {
  material: Cesium.Color.YELLOW.withAlpha(0.6),
  fill: true,
}

/** Collects control points to draw tailed attack arrow. */
class DrawTailedAttackArrow extends Draw {
  /** Max anchor size used by DrawTailedAttackArrow. */
  _maxAnchorSize: number

  /** Graphics used by DrawTailedAttackArrow. */
  _graphics: TailedAttackArrowGraphics

  /**
   * Initializes DrawTailedAttackArrow.
   * @param style Rendering options.
   */
  constructor(style: Record<string, any>) {
    super()
    this._maxAnchorSize = 3
    this._style = {
      ...DEF_STYLE,
      ...style,
    }
    this._graphics = new TailedAttackArrowGraphics()
  }

  /**
   * Mounts entity for DrawTailedAttackArrow.
   */
  _mountEntity(): void {
    this.drawTool.tooltipMess = '左击选择点位'
    this._delegate = new Cesium.Entity({
      polygon: {
        ...this._style,
        hierarchy: new Cesium.CallbackProperty(() => {
          if (this._positions.length > 2) {
            this._graphics.positions = this._positions
            return this._graphics.hierarchy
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
    let tailedAttackArrow = null
    if (this._positions.length) {
      tailedAttackArrow = new TailedAttackArrow(
        Transform.transformCartesianArrayToWGS84Array(this._positions)
      ).setStyle(this._style)
    }
    this._options.onDrawStop && this._options.onDrawStop(tailedAttackArrow)
  }

  /**
   * Processes the next control point supplied by the drawing tool.
   * @param position Geographic position.
   */
  _onDrawAnchor(position: C.Cartesian3): void {
    let len = this._positions.length
    this._positions.push(position)
    this.drawTool.fire(PlotEventType.CREATE_ANCHOR, { position })
    this._graphics.positions = this._positions
    if (len >= this._maxAnchorSize) {
      this._positions.pop()
      this.drawTool.fire(PlotEventType.DRAW_STOP)
    }
  }
}

export default DrawTailedAttackArrow
