/**
 * @Author : Caven Chen
 */

import type Viewer from '../../viewer/Viewer'
import type * as C from 'cesium'
import type Measure from '../Measure'
import { PlotEventType } from '../../event'

/** Draw manages draw state and operations. */
class Draw {
  /** Rendering overrides retained across updates. */
  _style: Record<string, any>

  /** Viewer that owns the current session. */
  _viewer!: Viewer

  /** Layer associated with the current operation. */
  _layer: any

  /** Underlying object used to render or control this instance. */
  _delegate: any

  /** Configuration applied to the current session. */
  _options: Record<string, any>

  /** Ordered vertices used to construct the geometry. */
  _positions: any

  /**
   * Initializes Draw.
   * @param style Rendering options.
   */
  constructor(style: Record<string, any> = {}) {
    this._style = style
    this._layer = undefined
    this._delegate = undefined
    this._options = {}
    this._positions = []
  }

  /**
   * Returns the draw tool for this draw.
   * @returns Draw tool.
   */
  get drawTool(): import('../../tools/DrawTool').default {
    return this._viewer.drawTool
  }

  /**
   * Prepares the renderable geometry and appearance before the overlay enters its layer.
   */
  _mountedHook(): void {}

  /**
   * Processes the next control point supplied by the drawing tool.
   * @param position Geographic position.
   */
  _onDrawAnchor(position: C.Cartesian3): void {}

  /**
   * Refreshes the preview as the active control point moves.
   * @param position Geographic position.
   */
  _onAnchorMoving(position: C.Cartesian3): void {
    this._positions.pop()
    this._positions.push(position)
    this._options.onCalc && this._options.onCalc(this._positions)
  }

  /**
   * Finalizes the geometry when the drawing session ends.
   */
  _onDrawStop(): void {
    this._unbindEvent()
    this._viewer.drawTool.deactivate()
    this._options.onDrawStop && this._options.onDrawStop(this._delegate)
  }

  /**
   * Subscribes to the input and scene events required while active.
   */
  _bindEvent(): void {
    this.drawTool.on(PlotEventType.DRAW_ANCHOR, this._onDrawAnchor, this)
    this.drawTool.on(PlotEventType.ANCHOR_MOVING, this._onAnchorMoving, this)
    this.drawTool.on(PlotEventType.DRAW_STOP, this._onDrawStop, this)
  }

  /**
   * Detaches the listeners installed for the active session.
   */
  _unbindEvent(): void {
    this.drawTool.off(PlotEventType.DRAW_ANCHOR, this._onDrawAnchor, this)
    this.drawTool.off(PlotEventType.ANCHOR_MOVING, this._onAnchorMoving, this)
    this.drawTool.off(PlotEventType.DRAW_STOP, this._onDrawStop, this)
  }

  /**
   * Starts the draw.
   * @param measure Measurement tool that owns this interaction.
   * @param options Configuration options.
   * @returns This instance for chaining.
   */
  start(
    measure: Pick<Measure, 'viewer' | 'layer'>,
    options: Record<string, any>
  ): this {
    this._viewer = measure.viewer
    this._layer = measure.layer
    this._options = options
    this._viewer.editTool.deactivate()
    this._viewer.drawTool.activate(options)
    this._mountedHook()
    this._unbindEvent()
    this._bindEvent()
    return this
  }
}

export default Draw
