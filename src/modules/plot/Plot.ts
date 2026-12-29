/**
 * @Author : Caven Chen
 */

import type Viewer from '../viewer/Viewer'
import type Overlay from '../overlay/Overlay'
import type { EventCallback } from '../../types'
import { Cesium } from '../../libs'
import { OverlayType } from '../overlay'

import DrawPoint from './draw/DrawPoint'
import DrawPolyline from './draw/DrawPolyline'
import DrawPolygon from './draw/DrawPolygon'
import DrawCircle from './draw/DrawCircle'
import DrawRectangle from './draw/DrawRectangle'
import DrawBillboard from './draw/DrawBillboard'
import DrawAttackArrow from './draw/DrawAttackArrow'
import DrawDoubleArrow from './draw/DrawDoubleArrow'
import DrawFineArrow from './draw/DrawFineArrow'
import DrawGatheringPlace from './draw/DrawGatheringPlace'
import DrawTailedAttackArrow from './draw/DrawTailedAttackArrow'
import DrawBezierCurve from './draw/DrawBezierCurve'

import EditPoint from './edit/EditPoint'
import EditPolyline from './edit/EditPolyline'
import EditPolygon from './edit/EditPolygon'
import EditCircle from './edit/EditCircle'
import EditRectangle from './edit/EditRectangle'
import EditBillboard from './edit/EditBillboard'
import EditAttackArrow from './edit/EditAttackArrow'
import EditDoubleArrow from './edit/EditDoubleArrow'
import EditFineArrow from './edit/EditFineArrow'
import EditGatheringPlace from './edit/EditGatheringPlace'
import EditTailedAttackArrow from './edit/EditTailedAttackArrow'
import EditBezierCurve from './edit/EditBezierCurve'

/** Plot manages plot state and operations. */
class Plot {
  /** Viewer that owns the current session. */
  _viewer!: Viewer

  /** Configuration applied to the current session. */
  _options: Record<string, any>

  /** Layer associated with the current operation. */
  _layer: import('cesium').CustomDataSource

  /** Current worker used by Plot. */
  _currentWorker: any

  /** Current lifecycle state. */
  _state: string | undefined

  /**
   * Initializes Plot with its Cesium CustomDataSource instance.
   * @param viewer Owning viewer.
   * @param options Configuration options.
   */
  constructor(viewer: Viewer, options: Record<string, any> = {}) {
    this._viewer = viewer
    this._options = options
    this._layer = new Cesium.CustomDataSource('plot-layer')
    this._viewer.dataSources.add(this._layer)
    this._currentWorker = undefined
    this._state = undefined
  }

  /**
   * Returns the owning viewer for this plot.
   * @returns Owning viewer.
   */
  get viewer(): Viewer {
    return this._viewer
  }

  /**
   * Returns the target layer for this plot.
   * @returns Target layer.
   */
  get layer(): import('cesium').CustomDataSource {
    return this._layer
  }

  /**
   * Returns the current lifecycle state for this plot.
   * @returns Current lifecycle state.
   */
  get state(): string | undefined {
    return this._state
  }

  /**
   * Creates draw worker for Plot.
   * @param type Registered type identifier.
   * @param style Rendering options.
   * @returns Draw worker.
   */
  _createDrawWorker(type: string, style: Record<string, any>) {
    let drawWorker = undefined
    switch (type) {
      case OverlayType.POINT:
        drawWorker = new DrawPoint(style)
        break
      case OverlayType.POLYLINE:
        drawWorker = new DrawPolyline(style)
        break
      case OverlayType.POLYGON:
        drawWorker = new DrawPolygon(style)
        break
      case OverlayType.CIRCLE:
        drawWorker = new DrawCircle(style)
        break
      case OverlayType.RECT:
        drawWorker = new DrawRectangle(style)
        break
      case OverlayType.BILLBOARD:
        drawWorker = new DrawBillboard(style)
        break
      case OverlayType.ATTACK_ARROW:
        drawWorker = new DrawAttackArrow(style)
        break
      case OverlayType.DOUBLE_ARROW:
        drawWorker = new DrawDoubleArrow(style)
        break
      case OverlayType.FINE_ARROW:
        drawWorker = new DrawFineArrow(style)
        break
      case OverlayType.TAILED_ATTACK_ARROW:
        drawWorker = new DrawTailedAttackArrow(style)
        break
      case OverlayType.GATHERING_PLACE:
        drawWorker = new DrawGatheringPlace(style)
        break
      case OverlayType.BEZIER_CURVE:
        drawWorker = new DrawBezierCurve(style)
        break
      default:
        break
    }
    return drawWorker
  }

  /**
   * Creates edit worker for Plot.
   * @param overlay Overlay instance.
   * @returns Edit worker.
   */
  _createEditWorker(overlay: Overlay) {
    let editWorker = undefined
    switch (overlay.type) {
      case OverlayType.POINT:
        editWorker = new EditPoint(overlay)
        break
      case OverlayType.POLYLINE:
        editWorker = new EditPolyline(overlay)
        break
      case OverlayType.POLYGON:
        editWorker = new EditPolygon(overlay)
        break
      case OverlayType.CIRCLE:
        editWorker = new EditCircle(overlay)
        break
      case OverlayType.RECT:
        editWorker = new EditRectangle(overlay)
        break
      case OverlayType.BILLBOARD:
        editWorker = new EditBillboard(overlay)
        break
      case OverlayType.ATTACK_ARROW:
        editWorker = new EditAttackArrow(overlay)
        break
      case OverlayType.DOUBLE_ARROW:
        editWorker = new EditDoubleArrow(overlay)
        break
      case OverlayType.FINE_ARROW:
        editWorker = new EditFineArrow(overlay)
        break
      case OverlayType.TAILED_ATTACK_ARROW:
        editWorker = new EditTailedAttackArrow(overlay)
        break
      case OverlayType.GATHERING_PLACE:
        editWorker = new EditGatheringPlace(overlay)
        break
      case OverlayType.BEZIER_CURVE:
        editWorker = new EditBezierCurve(
          overlay as import('../overlay/vector/BezierCurve').default
        )
        break
      default:
        break
    }
    return editWorker
  }

  /**
   * Draws the plot.
   * @param type Registered type identifier.
   * @param callback Callback to invoke.
   * @param style Rendering options.
   * @param clampToModel Clamp to model.
   * @returns This instance for chaining.
   */
  draw(
    type: string,
    callback: EventCallback,
    style: Record<string, any> = {},
    clampToModel: boolean = false
  ): this {
    this._state = 'draw'
    if (this._currentWorker) {
      this._currentWorker.stop()
    }
    let maxAnchorSize = style?.maxAnchorSize || 999
    style && delete style['maxAnchorSize']
    this._currentWorker = this._createDrawWorker(type, style)?.start(this, {
      ...this._options,
      maxAnchorSize: maxAnchorSize,
      onDrawStop: callback,
      clampToModel: clampToModel ?? this._options.clampToModel,
    })
    return this
  }

  /**
   * Provides edit for Plot.
   * @param overlay Overlay instance.
   * @param callback Callback to invoke.
   * @param clampToModel Clamp to model.
   * @returns This instance for chaining.
   */
  edit(
    overlay: Overlay,
    callback: EventCallback,
    clampToModel: boolean = false
  ): this {
    this._state = 'edit'
    if (this._currentWorker) {
      this._currentWorker.stop()
    }
    this._currentWorker = this._createEditWorker(overlay)?.start(this, {
      ...this._options,
      onEditStop: callback,
      clampToModel: clampToModel ?? this._options.clampToModel,
    })
    return this
  }

  /**
   * Stops the plot.
   * @returns Undefined.
   */
  stop() {
    if (this._currentWorker) {
      this._currentWorker.stop()
    }
    this._currentWorker = null
    return undefined
  }

  /**
   * Releases resources owned by this instance.
   * @returns This instance for chaining.
   */
  destroy(): this {
    this._viewer.dataSources.remove(this._layer)
    return this
  }
}

export default Plot
