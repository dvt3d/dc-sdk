/**
 * @Author : Caven Chen
 */

import type Viewer from '../../viewer/Viewer'
import type * as C from 'cesium'
import type Overlay from '../../overlay/Overlay'
import type Plot from '../Plot'
import { Cesium } from '../../../libs'
import { PlotEventType } from '../../event'
import { Transform } from '../../transform'

/** Edit manages edit state and operations. */
class Edit {
  /** Viewer that owns the current session. */
  _viewer!: Viewer

  /** Layer associated with the current operation. */
  _layer: any

  /** Overlay used by Edit. */
  _overlay: any

  /** Underlying object used to render or control this instance. */
  _delegate: any

  /** Configuration applied to the current session. */
  _options: Record<string, any>

  /** Ordered vertices used to construct the geometry. */
  _positions: C.Cartesian3[]

  /**
   * Initializes Edit with its Cesium Entity instance.
   * @param overlay Overlay instance.
   */
  constructor(overlay: Overlay) {
    this._layer = undefined
    this._overlay = overlay
    this._overlay.show = false
    this._delegate = new Cesium.Entity()
    this._delegate.merge(overlay.delegate)
    this._options = {}
    this._positions = []
  }

  /**
   * Returns the edit tool for this edit.
   * @returns Edit tool.
   */
  get editTool(): import('../../tools/EditTool').default {
    return this._viewer.editTool
  }

  /**
   * Prepares the renderable geometry and appearance before the overlay enters its layer.
   */
  _mountedHook(): void {}

  /**
   * Cleans up the active session when it stops.
   */
  _stoppedHook(): void {
    this._overlay.positions = Transform.transformCartesianArrayToWGS84Array(
      this._positions
    )
    this._overlay.show = true
    this._options.onEditStop && this._options.onEditStop(this._overlay)
  }

  /**
   * Mounts anchor for Edit.
   */
  _mountAnchor(): void {
    this._positions = Array.from(
      Transform.transformWGS84ArrayToCartesianArray(this._overlay.positions)
    )
    this._positions.forEach((item: any, index: number) => {
      this.editTool.fire(PlotEventType.CREATE_ANCHOR, {
        position: item,
        index: index,
      })
    })
  }

  /**
   * Commits the geometry after the control point stops moving.
   * @param anchor Anchor position and editing metadata.
   */
  _onEditAnchorStop({
    pickedAnchor,
    position,
  }: {
    pickedAnchor: any
    position: C.Cartesian3
  }): void {
    let properties = pickedAnchor.properties.getValue(Cesium.JulianDate.now())
    this._positions[properties.index] = position
  }

  /**
   * Refreshes the preview as the active control point moves.
   * @param anchor Anchor position and editing metadata.
   */
  _onAnchorMoving({
    pickedAnchor,
    position,
  }: {
    pickedAnchor: any
    position: C.Cartesian3
  }): void {
    let properties = pickedAnchor.properties.getValue(Cesium.JulianDate.now())
    this._positions[properties.index] = position
  }

  /**
   * Handles edit stop events for Edit.
   * @param anchor Anchor position and editing metadata.
   */
  _onEditStop({
    pickedAnchor,
    position,
  }: {
    pickedAnchor: any
    position: C.Cartesian3
  }): void {
    this._unbindEvent()
    this._viewer.editTool.deactivate()
    this._layer.entities.remove(this._delegate)
    this._stoppedHook()
  }

  /**
   * Subscribes to the input and scene events required while active.
   * @returns This instance for chaining.
   */
  _bindEvent(): this {
    this.editTool.on(PlotEventType.ANCHOR_MOVING, this._onAnchorMoving, this)
    this.editTool.on(
      PlotEventType.EDIT_ANCHOR_STOP,
      this._onEditAnchorStop,
      this
    )
    this.editTool.on(PlotEventType.EDIT_STOP, this._onEditStop, this)
    return this
  }

  /**
   * Detaches the listeners installed for the active session.
   */
  _unbindEvent(): void {
    this.editTool.off(PlotEventType.ANCHOR_MOVING, this._onAnchorMoving, this)
    this.editTool.off(
      PlotEventType.EDIT_ANCHOR_STOP,
      this._onEditAnchorStop,
      this
    )
    this.editTool.off(PlotEventType.EDIT_STOP, this._onEditStop, this)
  }

  /**
   * Starts the edit.
   * @param plot Plot.
   * @param options Configuration options.
   * @returns This instance for chaining.
   */
  start(plot: Plot, options: Record<string, any>): this {
    this._viewer = plot.viewer
    this._layer = plot.layer
    this._options = options
    this._viewer.editTool.deactivate()
    this._viewer.editTool.tooltipMess = '点击锚点移动,右击结束编辑'
    this._viewer.editTool.activate(options)
    this._mountedHook()
    this._mountAnchor()
    this._unbindEvent()
    this._bindEvent()
    return this
  }

  /**
   * Stops the edit.
   * @returns This instance for chaining.
   */
  stop(): this {
    this.editTool.fire(PlotEventType.EDIT_STOP, {
      pickedAnchor: null,
      position: null,
    })
    return this
  }
}

export default Edit
