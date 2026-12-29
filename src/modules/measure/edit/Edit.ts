/**
 * @Author : Caven Chen
 */

import type Viewer from '../../viewer/Viewer'
import type * as C from 'cesium'
import type Measure from '../Measure'
import { Cesium } from '../../../libs'
import { PlotEventType } from '../../event'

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
  _positions: any

  /**
   * Initializes Edit with its Cesium Entity instance.
   * @param overlay Overlay instance.
   */
  constructor(overlay: import('cesium').Entity) {
    this._layer = undefined
    this._overlay = overlay
    this._delegate = new Cesium.Entity()
    this._delegate.merge(overlay)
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
   * Mounts anchor for Edit.
   */
  _mountAnchor(): void {}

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
  }): void {}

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
  }): void {}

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
    this._viewer.editTool.activate(options)
    this._mountedHook()
    this._mountAnchor()
    this._unbindEvent()
    this._bindEvent()
    return this
  }
}

export default Edit
