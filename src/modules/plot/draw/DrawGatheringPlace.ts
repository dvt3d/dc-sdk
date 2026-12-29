/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import { Cesium } from '../../../libs'
import Draw from './Draw'
import { Transform } from '../../transform'
import { PlotEventType } from '../../event'
import { GatheringPlace } from '../../overlay'

import GatheringPlaceGraphics from '../graphics/GatheringPlaceGraphics'

const DEF_STYLE = {
  material: Cesium.Color.YELLOW.withAlpha(0.6),
  fill: true,
}

/** Collects control points to draw gathering place. */
class DrawGatheringPlace extends Draw {
  /** Max anchor size used by DrawGatheringPlace. */
  _maxAnchorSize: number

  /** Graphics used by DrawGatheringPlace. */
  _graphics: GatheringPlaceGraphics

  /**
   * Initializes DrawGatheringPlace.
   * @param style Rendering options.
   */
  constructor(style: Record<string, any>) {
    super()
    this._maxAnchorSize = 3
    this._style = {
      ...DEF_STYLE,
      ...style,
    }
    this._graphics = new GatheringPlaceGraphics()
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
    let gatheringPlace = null
    if (this._positions.length) {
      gatheringPlace = new GatheringPlace(
        Transform.transformCartesianArrayToWGS84Array(this._positions)
      ).setStyle(this._style)
    }
    this._options.onDrawStop && this._options.onDrawStop(gatheringPlace)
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

export default DrawGatheringPlace
