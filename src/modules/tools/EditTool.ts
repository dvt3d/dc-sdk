/**
 * @Author : Caven Chen
 */

import type Viewer from '../viewer/Viewer'
import type * as C from 'cesium'
import type { EventKey, EventCallback } from '../../types'
import { Cesium } from '../../libs'
import { MouseEventType, PlotEventType, PlotEvent } from '../event'
import IMG_CIRCLE_RED from '../images/circle_red.png'
import IMG_CIRCLE_BLUE from '../images/circle_blue.png'
import IMG_CIRCLE_YELLOW from '../images/circle_yellow.png'

const DEF_OPTS = {
  icon_center: IMG_CIRCLE_YELLOW,
  icon_anchor: IMG_CIRCLE_RED,
  icon_midAnchor: IMG_CIRCLE_BLUE,
  icon_size: [12, 12],
  clampToModel: true,
}

/** EditTool manages edit tool state and operations. */
class EditTool {
  /** Viewer that owns the current session. */
  _viewer!: Viewer

  /** Anchor layer used by EditTool. */
  _anchorLayer: any

  /** Configuration applied to the current session. */
  _options: Record<string, any>

  /** Plot event used by EditTool. */
  _plotEvent: PlotEvent

  /** Text shown beside the pointer during interaction. */
  _tooltipMess: string

  /** Picked anchor used by EditTool. */
  _pickedAnchor: any

  /** Is moving used by EditTool. */
  _isMoving: boolean

  /** Anchors used by EditTool. */
  _anchors: any

  /**
   * Initializes EditTool with its Cesium CustomDataSource instance.
   */
  constructor() {
    this._anchorLayer = new Cesium.CustomDataSource('edit-anchor-layer')
    this._options = {}
    this._plotEvent = new PlotEvent()
    this._tooltipMess = ''
    this._pickedAnchor = undefined
    this._isMoving = false
    this._anchors = []
  }

  /**
   * Updates the tooltip text for this edit tool.
   * @param tooltipMess Tooltip text.
   */
  set tooltipMess(tooltipMess: string) {
    this._tooltipMess = tooltipMess
  }

  /**
   * Handles click events for EditTool.
   * @param e Event dispatched by the active input handler.
   * @returns False when processing stops early, otherwise undefined.
   */
  _onClick(e: import('../../types').PointerInfo) {
    if (this._isMoving) {
      let position =
        this._options.clampToModel && e.position
          ? e.position
          : e.surfacePosition
      if (!position) {
        return false
      }
      if (
        this._pickedAnchor &&
        this._pickedAnchor.position &&
        this._pickedAnchor.properties
      ) {
        this._pickedAnchor.position.setValue(position)
        this._plotEvent.fire(PlotEventType.EDIT_ANCHOR_STOP, {
          pickedAnchor: this._pickedAnchor,
          position,
        })
      }
      this._isMoving = false
    } else {
      if (!e.target || !e.target.id) {
        return false
      }
      this._pickedAnchor = e.target.id
      this._isMoving = true
    }
  }

  /**
   * Handles mouse move events for EditTool.
   * @param e Event dispatched by the active input handler.
   * @returns False when processing stops early, otherwise undefined.
   */
  _onMouseMove(e: import('../../types').PointerInfo) {
    this._viewer.tooltip.showAt(e.windowPosition, this._tooltipMess)
    if (!this._isMoving && this._anchors.length !== 0) {
      return false
    }
    let position =
      this._options.clampToModel && e.position ? e.position : e.surfacePosition
    if (!position) {
      return false
    }
    if (
      this._pickedAnchor &&
      this._pickedAnchor.position &&
      this._pickedAnchor.properties
    ) {
      this._pickedAnchor.position.setValue(position)
      this._plotEvent.fire(PlotEventType.ANCHOR_MOVING, {
        pickedAnchor: this._pickedAnchor,
        position,
      })
    } else if (this._anchors.length === 0) {
      this._plotEvent.fire(PlotEventType.ANCHOR_MOVING, {
        position,
      })
    }
  }

  /**
   * Handles right click events for EditTool.
   * @param e Event dispatched by the active input handler.
   */
  _onRightClick(e: import('../../types').PointerInfo): void {
    let position =
      this._options.clampToModel && e.position ? e.position : e.surfacePosition
    this._plotEvent.fire(PlotEventType.EDIT_STOP, {
      pickedAnchor: this._pickedAnchor,
      position,
    })
  }

  /**
   * Handles create anchor events for EditTool.
   * @param anchor Anchor position and editing metadata.
   */
  _onCreateAnchor({
    position,
    index,
    isCenter = false,
    isMid = false,
  }: {
    position: C.Cartesian3
    index: number
    isCenter?: boolean
    isMid?: boolean
  }): void {
    let image = isMid
      ? this._options.icon_midAnchor
      : isCenter
        ? this._options.icon_center
        : this._options.icon_anchor
    let anchor = this._anchorLayer.entities.add({
      position: position,
      billboard: {
        image: image,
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
      properties: {
        isMid: isMid,
        index: index,
      },
    })
    this._anchors.push(anchor)
  }

  /**
   * Handles update anchor events for EditTool.
   * @param anchor Anchor position and editing metadata.
   */
  _onUpdateAnchor({
    index,
    position,
  }: {
    index: number
    position: C.Cartesian3
  }): void {
    this._anchors[index] && this._anchors[index].position.setValue(position)
  }

  /**
   * Handles clear anchor events for EditTool.
   */
  _onClearAnchor(): void {
    this._anchorLayer.entities.removeAll()
    this._anchors = []
  }

  /**
   * Subscribes to the input and scene events required while active.
   */
  _bindEvent(): void {
    this._viewer.on(MouseEventType.CLICK, this._onClick, this)
    this._viewer.on(MouseEventType.MOUSE_MOVE, this._onMouseMove, this)
    this._viewer.on(MouseEventType.RIGHT_CLICK, this._onRightClick, this)
    this._plotEvent.on(PlotEventType.CREATE_ANCHOR, this._onCreateAnchor, this)
    this._plotEvent.on(PlotEventType.UPDATE_ANCHOR, this._onUpdateAnchor, this)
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
    this._plotEvent.off(PlotEventType.UPDATE_ANCHOR, this._onUpdateAnchor, this)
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
   * @param params Parmas.
   * @returns This instance for chaining.
   */
  fire(type: EventKey, params?: unknown): this {
    this._plotEvent.fire(type, params)
    return this
  }

  /**
   * Activates the edit tool.
   * @param options Configuration options.
   * @returns This instance for chaining.
   */
  activate(options: Record<string, any> = {}): this {
    this._anchorLayer.entities.removeAll()
    this._anchors = []
    this._viewer.tooltip.enable = true
    this._options = { ...DEF_OPTS, ...options }
    this._unbindEvent()
    this._bindEvent()
    this.fire(PlotEventType.EDIT_START, this._options)
    return this
  }

  /**
   * Deactivates the edit tool.
   * @returns This instance for chaining.
   */
  deactivate(): this {
    this._unbindEvent()
    this._viewer.tooltip.enable = false
    this._anchorLayer.entities.removeAll()
    this._anchors = []
    return this
  }

  /**
   * Installs the edit tool.
   * @param viewer Owning viewer.
   */
  install(viewer: Viewer): void {
    this._viewer = viewer
    this._viewer.dataSources.add(this._anchorLayer)
    Object.defineProperty(this._viewer, 'editTool', {
      value: this,
      writable: false,
    })
  }
}

export default EditTool
