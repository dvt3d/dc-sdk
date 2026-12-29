/**
 * @Author : Caven Chen
 */

import type Viewer from '../../viewer/Viewer'
import type * as C from 'cesium'
import type { EventKey } from '../../../types'
import { Cesium } from '../../../libs'
import { MouseEventType } from '../EventType'
import Event from '../Event'

/**
 * Mouse events in 3D scene, optimized Cesium event model
 */
class MouseEvent extends Event {
  /** Cesium input handler released during teardown. */
  _handler!: C.ScreenSpaceEventHandler

  /** Viewer that owns the current session. */
  _viewer!: Viewer

  /** Selected used by MouseEvent. */
  _selected: ReturnType<MouseEvent['_getMouseInfo']> | undefined

  /** Enable event propagation used by MouseEvent. */
  _enableEventPropagation: boolean

  /** Enable mouse over used by MouseEvent. */
  _enableMouseOver: boolean

  /** Enable mouse move pick used by MouseEvent. */
  _enableMouseMovePick: boolean

  /**
   * Initializes MouseEvent.
   * @param viewer Owning viewer.
   * @param options Configuration options.
   */
  constructor(viewer: Viewer, options: Record<string, any> = {}) {
    super(MouseEventType)
    this._viewer = viewer
    this._selected = undefined
    this._enableEventPropagation = !!options.enableEventPropagation
    this._enableMouseOver = !!options.enableMouseOver
    this._enableMouseMovePick = !!options.enableMouseMovePick
    this._registerEvent()
    this._addDefaultEvent()
  }

  /**
   * Updates the event propagation flag for this mouse event.
   * @param enableEventPropagation Event propagation flag.
   */
  set enableEventPropagation(enableEventPropagation: boolean) {
    this._enableEventPropagation = enableEventPropagation
  }

  /**
   * Returns the event propagation flag for this mouse event.
   * @returns Event propagation flag.
   */
  get enableEventPropagation(): boolean {
    return this._enableEventPropagation
  }

  /**
   * Updates the hover detection flag for this mouse event.
   * @param enableMouseOver Hover detection flag.
   */
  set enableMouseOver(enableMouseOver: boolean) {
    this._enableMouseOver = enableMouseOver
  }

  /**
   * Returns the hover detection flag for this mouse event.
   * @returns Hover detection flag.
   */
  get enableMouseOver(): boolean {
    return this._enableMouseOver
  }

  /**
   * Updates the flag for picking during pointer movement for this mouse event.
   * @param enableMouseMovePick Flag for picking during pointer movement.
   */
  set enableMouseMovePick(enableMouseMovePick: boolean) {
    this._enableMouseMovePick = enableMouseMovePick
  }

  /**
   * Returns the flag for picking during pointer movement for this mouse event.
   * @returns Flag for picking during pointer movement.
   */
  get enableMouseMovePick(): boolean {
    return this._enableMouseMovePick
  }

  /**
   * Creates a Cesium event dispatcher for each supported event type.
   */
  _registerEvent(): void {
    const handler = (this._handler = new Cesium.ScreenSpaceEventHandler(
      this._viewer.canvas
    ))
    Object.keys(Cesium.ScreenSpaceEventType).forEach((key) => {
      let type =
        Cesium.ScreenSpaceEventType[
          key as keyof typeof Cesium.ScreenSpaceEventType
        ]
      this._cache[type] = new Cesium.Event()
      handler.setInputAction((movement: unknown) => {
        this._cache[type].raiseEvent(movement)
      }, type)
    })
  }

  /**
   * Add default event for the viewer.
   */
  _addDefaultEvent(): void {
    this.on(this._types.LEFT_DOWN, this._leftDownHandler, this)
    this.on(this._types.LEFT_UP, this._leftUpHandler, this)
    this.on(this._types.CLICK, this._clickHandler, this)
    this.on(this._types.DB_CLICK, this._dbClickHandler, this)
    this.on(this._types.RIGHT_DOWN, this._rightDownHandler, this)
    this.on(this._types.RIGHT_UP, this._rightUpHandler, this)
    this.on(this._types.RIGHT_CLICK, this._rightClickHandler, this)
    this.on(this._types.MOUSE_MOVE, this._mouseMoveHandler, this)
    this.on(this._types.WHEEL, this._mouseWheelHandler, this)
  }

  /**
   * Offsets the pointer coordinates relative to the viewer canvas.
   * @param position Pixel coordinates relative to the canvas.
   * @returns Pointer position corrected for the viewer offset.
   */
  _adjustPosition(position: C.Cartesian2) {
    const rect = this._viewer.canvas.getBoundingClientRect()
    const scale_x = this._viewer.canvas.offsetWidth / rect.width
    const scale_y = this._viewer.canvas.offsetHeight / rect.height
    return new Cesium.Cartesian2(position.x * scale_x, position.y * scale_y)
  }

  /**
   * Retrieves mouse position for MouseEvent.
   * @param windowPosition Window position.
   * @returns The world position at the pointer, when available.
   */
  _getMousePosition(windowPosition: C.Cartesian2) {
    let scene = this._viewer.scene
    let position = undefined
    let wgs84Position = undefined
    let surfacePosition = undefined
    let wgs84SurfacePosition = undefined

    /**
     * Converts a successful globe pick to longitude, latitude and altitude.
     * @param cartesian Cartesian coordinates.
     */
    const cartesianToWGS84 = (cartesian: C.Cartesian3 | undefined) => {
      if (!cartesian) {
        return undefined
      }
      let c = Cesium.Ellipsoid.WGS84.cartesianToCartographic(cartesian)
      if (!c) {
        return undefined
      }
      return {
        lng: Cesium.Math.toDegrees(c.longitude),
        lat: Cesium.Math.toDegrees(c.latitude),
        alt: c.height,
      }
    }

    if (scene.pickPositionSupported) {
      position = scene.pickPosition(windowPosition)
      wgs84Position = cartesianToWGS84(position)
    }

    if (
      scene.mode === Cesium.SceneMode.SCENE3D &&
      !(this._viewer.terrainProvider instanceof Cesium.EllipsoidTerrainProvider)
    ) {
      let ray = scene.camera.getPickRay(windowPosition)
      surfacePosition = ray && scene.globe.pick(ray, scene)
    } else {
      surfacePosition = scene.camera.pickEllipsoid(
        windowPosition,
        Cesium.Ellipsoid.WGS84
      )
    }
    wgs84SurfacePosition = cartesianToWGS84(surfacePosition)
    return {
      windowPosition,
      position,
      wgs84Position,
      surfacePosition,
      wgs84SurfacePosition,
    }
  }

  /**
   * Gets the mouse information for the mouse event.
   * @param position Geographic position.
   * @returns The picked object and coordinates for the pointer event.
   */
  _getMouseInfo(position: C.Cartesian2) {
    return {
      ...this._getMousePosition(this._adjustPosition(position)),
      target: this._viewer.scene.pick(this._adjustPosition(position)),
    }
  }

  /**
   * Gets the drill pick overlays for the mouse event.
   * @param windowPosition Window position.
   * @param exclude Exclude.
   * @returns Drill infos.
   */
  _getDrillInfos(windowPosition: C.Cartesian2, exclude: any) {
    let drillInfos = []
    const scene = this._viewer.scene
    const targets = scene.drillPick(windowPosition) || []
    for (const target of targets) {
      const targetInfo = this._getTargetInfo(target)
      if (targetInfo?.overlay?.overlayId !== exclude.overlayId) {
        drillInfos.push(targetInfo)
      }
    }
    return drillInfos
  }

  /**
   * Retrieves target object for MouseEvent.
   * @param target Target of the operation.
   * @returns The picked object, if any.
   */
  _getTargetObject(target: any) {
    let feature = null
    let object = null
    if (target?.id instanceof Cesium.Entity) {
      object = target.id
    } else if (target instanceof Cesium.Cesium3DTileFeature) {
      object = target.tileset
      feature = target
    } else if (target?.primitive instanceof Cesium.Cesium3DTileset) {
      object = target.primitive
    } else if (target?.primitive) {
      object = target.primitive
    }
    return {
      overlayId: object?.overlayId,
      layerId: object?.layerId,
      object,
      feature,
    }
  }

  /**
   * Returns the target information for the mouse event.
   * @param target Target of the operation.
   * @returns The layer, overlay and feature associated with the pick.
   */
  _getTargetInfo(target: any) {
    const { overlayId, layerId, feature } = this._getTargetObject(target)
    const layers = this._viewer.getLayers()
    const layer = layerId
      ? layers.find((item: any) => item.layerId === layerId)
      : null
    const overlay =
      overlayId && layer?.getOverlay ? layer.getOverlay(overlayId) : null
    if (overlay && feature?.getPropertyIds) {
      let propertyNames = feature.getPropertyIds() || []
      for (const propertyName of propertyNames) {
        overlay.attr[propertyName] = feature.getProperty(propertyName)
      }
    }
    return {
      layer: layer,
      overlay: overlay,
      feature: feature,
      instanceId: target?.instanceId,
    }
  }

  /**
   * Trigger subscription event.
   * @param type Registered type identifier.
   * @param mouseInfo Mouse info.
   */
  _raiseEvent(type: EventKey, mouseInfo: Record<string, any> = {}): void {
    const targetInfo: Partial<ReturnType<MouseEvent['_getTargetInfo']>> =
      this._getTargetInfo(mouseInfo.target) || {}
    const { overlay, layer } = targetInfo

    /**
     * Dispatches to a target only when a listener is registered.
     * @param eventHost Event host.
     * @param payload Payload.
     */
    const doRaise = (eventHost: any, payload: any) => {
      if (!eventHost || typeof eventHost.getEvent !== 'function') return false
      const event = eventHost.getEvent(type)
      if (!event || event.numberOfListeners <= 0) return false
      event.raiseEvent(payload)
      return true
    }

    // raise event for overlay
    const eventParams = { ...targetInfo, ...mouseInfo }
    let handled = doRaise(overlay?.overlayEvent, eventParams)
    if (overlay?.allowDrillPicking) {
      const drillInfos =
        this._getDrillInfos(mouseInfo.windowPosition, overlay) || []
      for (const drillInfo of drillInfos) {
        const dOverlay = drillInfo?.overlay
        const dLayer = drillInfo?.layer
        const drillEventParams = { ...drillInfo, ...mouseInfo }
        let dHandled = doRaise(dOverlay?.overlayEvent, drillEventParams)
        if (!dHandled) {
          doRaise(dLayer?.layerEvent, drillEventParams)
        }
      }
    }

    // raise event for layer
    if (!handled || this._enableEventPropagation) {
      handled = doRaise(layer?.layerEvent, eventParams)
    }

    // raise event for viewer
    if (!handled || this._enableEventPropagation) {
      doRaise(this._viewer?.viewerEvent, eventParams)
    }
  }

  /**
   * Default click event handler.
   * @param movement Pointer coordinates in canvas pixels.
   * @returns False when required pointer coordinates are missing.
   */
  _clickHandler(movement: C.ScreenSpaceEventHandler.PositionedEvent) {
    if (!movement?.position) {
      return false
    }
    this._raiseEvent(
      MouseEventType.CLICK,
      this._getMouseInfo(movement.position)
    )
  }

  /**
   * Default dbClick event handler.
   * @param movement Pointer coordinates in canvas pixels.
   * @returns False when required pointer coordinates are missing.
   */
  _dbClickHandler(movement: C.ScreenSpaceEventHandler.PositionedEvent) {
    if (!movement?.position) {
      return false
    }
    this._raiseEvent(
      MouseEventType.DB_CLICK,
      this._getMouseInfo(movement.position)
    )
  }

  /**
   * Default rightClick event handler.
   * @param movement Pointer coordinates in canvas pixels.
   * @returns False when required pointer coordinates are missing.
   */
  _rightClickHandler(movement: C.ScreenSpaceEventHandler.PositionedEvent) {
    if (!movement?.position) {
      return false
    }
    this._raiseEvent(
      MouseEventType.RIGHT_CLICK,
      this._getMouseInfo(movement.position)
    )
  }

  /**
   * Default mousemove event handler.
   * @param movement Pointer coordinates in canvas pixels.
   * @returns False when required pointer coordinates are missing.
   */
  _mouseMoveHandler(movement: C.ScreenSpaceEventHandler.MotionEvent) {
    if (!movement?.endPosition) {
      return false
    }
    if (this._enableMouseMovePick) {
      let mouseInfo = this._getMouseInfo(movement.endPosition)
      this._viewer.canvas.style.cursor = mouseInfo.target
        ? 'pointer'
        : 'default'
      this._raiseEvent(MouseEventType.MOUSE_MOVE, mouseInfo)
      if (this._enableMouseOver) {
        if (
          !this._selected ||
          this._getTargetObject(this._selected.target).overlayId !==
            this._getTargetObject(mouseInfo.target).overlayId
        ) {
          // add event for overlay
          this._raiseEvent(MouseEventType.MOUSE_OUT, this._selected)
          this._raiseEvent(MouseEventType.MOUSE_OVER, mouseInfo)
          this._selected = mouseInfo
        }
      }
    } else {
      this._raiseEvent(
        MouseEventType.MOUSE_MOVE,
        this._getMousePosition(this._adjustPosition(movement.endPosition))
      )
    }
  }

  /**
   * Default mouse left down event handler.
   * @param movement Pointer coordinates in canvas pixels.
   * @returns False when required pointer coordinates are missing.
   */
  _leftDownHandler(movement: C.ScreenSpaceEventHandler.PositionedEvent) {
    if (!movement?.position) {
      return false
    }
    this._raiseEvent(
      MouseEventType.LEFT_DOWN,
      this._getMouseInfo(movement.position)
    )
  }

  /**
   * Default mouse left up event handler.
   * @param movement Pointer coordinates in canvas pixels.
   * @returns False when required pointer coordinates are missing.
   */
  _leftUpHandler(movement: C.ScreenSpaceEventHandler.PositionedEvent) {
    if (!movement?.position) {
      return false
    }
    this._raiseEvent(
      MouseEventType.LEFT_UP,
      this._getMouseInfo(movement.position)
    )
  }

  /**
   * Default mouse right down event handler.
   * @param movement Pointer coordinates in canvas pixels.
   * @returns False when required pointer coordinates are missing.
   */
  _rightDownHandler(movement: C.ScreenSpaceEventHandler.PositionedEvent) {
    if (!movement?.position) {
      return false
    }
    this._raiseEvent(
      MouseEventType.RIGHT_DOWN,
      this._getMouseInfo(movement.position)
    )
  }

  /**
   * Default mouse right up event handler.
   * @param movement Pointer coordinates in canvas pixels.
   * @returns False when required pointer coordinates are missing.
   */
  _rightUpHandler(movement: C.ScreenSpaceEventHandler.PositionedEvent) {
    if (!movement?.position) {
      return false
    }
    this._raiseEvent(
      MouseEventType.RIGHT_UP,
      this._getMouseInfo(movement.position)
    )
  }

  /**
   * Default mouse wheel event handler.
   * @param movement Wheel movement in pixels.
   */
  _mouseWheelHandler(movement: number): void {
    this._raiseEvent(MouseEventType.WHEEL, { movement })
  }

  /** Detaches Cesium pointer handlers when the owning viewer is destroyed. */
  destroy(): void {
    if (!this._handler.isDestroyed()) this._handler.destroy()
  }
}

export default MouseEvent
