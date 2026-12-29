/**
 * @Author : Caven Chen
 */

import type Viewer from '../viewer/Viewer'
import type * as C from 'cesium'
import type { EventKey, EventCallback } from '../../types'
import { Cesium } from '../../libs'
import { MouseEventType, PlotEventType, PlotEvent } from '../event'
import IMG_CIRCLE_RED from '../images/circle_red.png'
import IMG_CIRCLE_YELLOW from '../images/circle_yellow.png'

const DEF_OPTS = {
  icon_center: IMG_CIRCLE_YELLOW,
  icon_anchor: IMG_CIRCLE_RED,
  icon_size: [12, 12],
  clampToModel: false,
  maxAnchorSize: 999,
}

/** DrawTool manages draw tool state and operations. */
class DrawTool {
  /** Viewer that owns the current session. */
  _viewer!: Viewer

  /** Anchor layer used by DrawTool. */
  _anchorLayer: any

  /** Floating anchor used by DrawTool. */
  _floatingAnchor: any

  /** Configuration applied to the current session. */
  _options: Record<string, any>

  /** Plot event used by DrawTool. */
  _plotEvent: PlotEvent

  /** Text shown beside the pointer during interaction. */
  _tooltipMess: string

  /**
   * Initializes DrawTool with its Cesium CustomDataSource instance.
   */
  constructor() {
    this._anchorLayer = new Cesium.CustomDataSource('draw-anchor-layer')
    this._floatingAnchor = undefined
    this._options = {}
    this._plotEvent = new PlotEvent()
    this._tooltipMess = ''
  }

  /**
   * Updates the tooltip text for this draw tool.
   * @param tooltipMess Tooltip text.
   */
  set tooltipMess(tooltipMess: string) {
    this._tooltipMess = tooltipMess
  }

  /**
   * Retrieves event position for DrawTool.
   * @param e Event dispatched by the active input handler.
   * @returns World coordinates picked for the drawing event.
   */
  _getEventPosition(e: import('../../types').PointerInfo) {
    return this._options.clampToModel && e.position
      ? e.position
      : e.surfacePosition
  }

  /**
   * Handles click events for DrawTool.
   * @param e Event dispatched by the active input handler.
   * @returns False when the operation stops before completion.
   */
  _onClick(e: import('../../types').PointerInfo) {
    let position = this._getEventPosition(e)
    if (!position) {
      return false
    }
    if (!this._floatingAnchor) {
      this._floatingAnchor = this._onCreateAnchor({ position })
    }
    this._plotEvent.fire(PlotEventType.DRAW_ANCHOR, position)
  }

  /**
   * Handles mouse move events for DrawTool.
   * @param e Event dispatched by the active input handler.
   * @returns False when the operation stops before completion.
   */
  _onMouseMove(e: import('../../types').PointerInfo) {
    this._viewer.tooltip.showAt(e.windowPosition, this._tooltipMess)
    let position = this._getEventPosition(e)
    if (!position) {
      return false
    }
    this._floatingAnchor && this._floatingAnchor.position.setValue(position)
    this._plotEvent.fire(PlotEventType.ANCHOR_MOVING, position)
  }

  /**
   * Handles right click events for DrawTool.
   * @param e Event dispatched by the active input handler.
   */
  _onRightClick(e: import('../../types').PointerInfo): void {
    this._plotEvent.fire(PlotEventType.DRAW_STOP, this._getEventPosition(e))
  }

  /**
   * Handles create anchor events for DrawTool.
   * @param anchor Anchor position and editing metadata.
   * @returns The new draggable anchor entity.
   */
  _onCreateAnchor({
    position,
    isCenter = false,
  }: {
    position: C.Cartesian3
    isCenter?: boolean
  }) {
    return this._anchorLayer.entities.add({
      position: position,
      billboard: {
        image: isCenter ? this._options.icon_center : this._options.icon_anchor,
        width: this._options.icon_size[0],
        height: this._options.icon_size[1],
        pixelOffset: this._options.pixelOffset || new Cesium.Cartesian2(0, 0),
        eyeOffset: this._options.eyeOffset || new Cesium.Cartesian3(0, 0, -100),
        disableDepthTestDistance: this._options.disableDepthTestDistance ?? 0,
        heightReference:
          this._viewer.scene.mode === Cesium.SceneMode.SCENE3D &&
          !this._options.clampToModel
            ? Cesium.HeightReference.CLAMP_TO_GROUND
            : Cesium.HeightReference.NONE,
      },
    })
  }

  /**
   * Handles clear anchor events for DrawTool.
   */
  _onClearAnchor(): void {
    this._anchorLayer.entities.removeAll()
  }

  /**
   * Subscribes to the input and scene events required while active.
   */
  _bindEvent(): void {
    this._viewer.on(MouseEventType.CLICK, this._onClick, this)
    this._viewer.on(MouseEventType.MOUSE_MOVE, this._onMouseMove, this)
    this._viewer.on(MouseEventType.RIGHT_CLICK, this._onRightClick, this)
    this._plotEvent.on(PlotEventType.CREATE_ANCHOR, this._onCreateAnchor, this)
    this._plotEvent.on(PlotEventType.CLEAR_ANCHOR, this._onClearAnchor, this)
  }

  /**
   * Detaches the listeners installed for the active session.
   */
  _unbindEvent(): void {
    this._viewer.off(MouseEventType.CLICK, this._onClick, this)
    this._viewer.off(MouseEventType.MOUSE_MOVE, this._onMouseMove, this)
    this._viewer.off(MouseEventType.RIGHT_CLICK, this._onRightClick, this)
    this._plotEvent.off(PlotEventType.CREATE_ANCHOR, this._onCreateAnchor, this)
    this._plotEvent.off(PlotEventType.CLEAR_ANCHOR, this._onClearAnchor, this)
  }

  /**
   * Registers a listener for the requested event type.
   * @param type Registered type identifier.
   * @param callback Callback to invoke.
   * @param context Receiver used when invoking the callback.
   * @returns This instance for chaining.
   */
  on(type: EventKey, callback: EventCallback, context?: unknown): this {
    this._plotEvent.on(type, callback, context || this)
    return this
  }

  /**
   * Unsubscribes a listener using its original callback and context.
   * @param type Registered type identifier.
   * @param callback Callback to invoke.
   * @param context Receiver used when invoking the callback.
   * @returns This instance for chaining.
   */
  off(type: EventKey, callback: EventCallback, context?: unknown): this {
    this._plotEvent.off(type, callback, context || this)
    return this
  }

  /**
   * Dispatches the payload to listeners of the requested event.
   * @param type Registered type identifier.
   * @param params Event payload.
   * @returns This instance for chaining.
   */
  fire(type: EventKey, params: Record<string, any> = {}): this {
    this._plotEvent.fire(type, params)
    return this
  }

  /**
   * Activates the draw tool.
   * @param options Configuration options.
   * @returns This instance for chaining.
   */
  activate(options: Record<string, any> = {}): this {
    this._viewer.tooltip.enable = true
    this._options = { ...DEF_OPTS, ...options }
    this._unbindEvent()
    this._bindEvent()
    this.fire(PlotEventType.DRAW_START, this._options)
    return this
  }

  /**
   * Deactivates the draw tool.
   * @returns This instance for chaining.
   */
  deactivate(): this {
    this._unbindEvent()
    this._viewer.tooltip.enable = false
    this._anchorLayer.entities.removeAll()
    this._floatingAnchor = undefined
    return this
  }

  /**
   * Installs the draw tool.
   * @param viewer Owning viewer.
   */
  install(viewer: Viewer): void {
    this._viewer = viewer
    this._viewer.dataSources.add(this._anchorLayer)
    Object.defineProperty(this._viewer, 'drawTool', {
      value: this,
      writable: false,
    })
  }
}

export default DrawTool
