/**
 * @Author : Caven Chen
 */

import type Viewer from '../../viewer/Viewer'
import type * as C from 'cesium'
import type Overlay from '../../overlay/Overlay'
import type { EventKey, PointerInfo, ViewerOptions } from '../../../types'
import { Cesium } from '../../../libs'
import { MouseEventType } from '../EventType'
import Event from '../Event'

type MouseInfo = Omit<PointerInfo, 'target'> & { target?: unknown }
type PickInfo = ReturnType<MouseEvent['_getTargetInfo']>
type PointerHit = MouseInfo & PickInfo

/** Routes Cesium canvas input to SDK overlays, layers and the viewer. */
class MouseEvent extends Event {
  /** Cesium input handler released during teardown. */
  _handler!: C.ScreenSpaceEventHandler

  /** Viewer that owns the current session. */
  _viewer: Viewer

  /** Last pointer sample for each hovered overlay, including drilled hits. */
  _selected: Map<Overlay, PointerHit> = new Map()

  /** Legacy attributes added by the last feature pick, keyed by attribute bag. */
  _featureAttrs: WeakMap<object, Map<string, unknown>> = new WeakMap()

  /** Inline canvas cursor before movement picking took control. */
  _cursor: string | undefined

  /** Whether handled events continue to parent listeners. */
  _enableEventPropagation: boolean

  /** Whether movement picks generate hover transitions. */
  _enableMouseOver: boolean

  /** Whether movement samples include scene objects. */
  _enableMouseMovePick: boolean

  /**
   * Registers canvas input listeners for the viewer.
   * @param viewer Owning viewer.
   * @param options Viewer input flags, all disabled by default.
   */
  constructor(viewer: Viewer, options: ViewerOptions = {}) {
    super(MouseEventType)
    this._viewer = viewer
    this._enableEventPropagation = !!options.enableEventPropagation
    this._enableMouseOver = !!options.enableMouseOver
    this._enableMouseMovePick = !!options.enableMouseMovePick
    this._registerEvent()
    this._addDefaultEvent()
    viewer.canvas.addEventListener('mouseleave', this._mouseLeaveHandler)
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
   * Enables hover detection or clears the tracked overlays.
   * @param enableMouseOver Hover detection flag.
   */
  set enableMouseOver(enableMouseOver: boolean) {
    this._enableMouseOver = enableMouseOver
    if (!enableMouseOver) this._selected.clear()
  }

  /**
   * Returns the hover detection flag for this mouse event.
   * @returns Hover detection flag.
   */
  get enableMouseOver(): boolean {
    return this._enableMouseOver
  }

  /**
   * Enables movement picking or clears hover state and restores the cursor.
   * @param enableMouseMovePick Flag for picking during pointer movement.
   */
  set enableMouseMovePick(enableMouseMovePick: boolean) {
    this._enableMouseMovePick = enableMouseMovePick
    if (!enableMouseMovePick) this._resetPointer()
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
      const type =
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
   * Routes button, movement and wheel input to the corresponding SDK handlers.
   */
  _addDefaultEvent(): void {
    for (const type of [
      MouseEventType.LEFT_DOWN,
      MouseEventType.LEFT_UP,
      MouseEventType.CLICK,
      MouseEventType.DB_CLICK,
      MouseEventType.RIGHT_DOWN,
      MouseEventType.RIGHT_UP,
      MouseEventType.RIGHT_CLICK,
    ]) {
      this.on(type, (movement: C.ScreenSpaceEventHandler.PositionedEvent) =>
        this._handlePositionEvent(type, movement)
      )
    }
    this.on(this._types.MOUSE_MOVE, this._mouseMoveHandler, this)
    this.on(this._types.WHEEL, this._mouseWheelHandler, this)
  }

  /**
   * Compensates for CSS scaling on each visible canvas axis.
   * @param position Pixel coordinates relative to the canvas.
   * @returns Canvas pixels, retaining the original coordinate on zero-size axes.
   */
  _adjustPosition(position: C.Cartesian2) {
    const canvas = this._viewer.canvas
    const rect = canvas.getBoundingClientRect()
    const scaleX = rect.width ? canvas.offsetWidth / rect.width : 1
    const scaleY = rect.height ? canvas.offsetHeight / rect.height : 1
    return new Cesium.Cartesian2(position.x * scaleX, position.y * scaleY)
  }

  /**
   * Converts a world point to geographic coordinates on WGS84.
   * @param point Earth-centered Cartesian position in meters, if picked.
   * @returns Longitude and latitude in degrees and altitude in meters, or undefined.
   */
  _cartesianToWGS84(point?: C.Cartesian3) {
    const c = point && Cesium.Ellipsoid.WGS84.cartesianToCartographic(point)
    if (!c) return undefined
    return {
      lng: Cesium.Math.toDegrees(c.longitude),
      lat: Cesium.Math.toDegrees(c.latitude),
      alt: c.height,
    }
  }

  /**
   * Samples the depth buffer and the terrain or ellipsoid independently.
   * @param windowPosition Scale-adjusted canvas coordinates in pixels.
   * @returns Canvas, Cartesian and WGS84 positions with missing picks left undefined.
   */
  _getMousePosition(windowPosition: C.Cartesian2) {
    const scene = this._viewer.scene
    const position = scene.pickPositionSupported
      ? scene.pickPosition(windowPosition)
      : undefined
    let surfacePosition: C.Cartesian3 | undefined
    if (
      scene.mode === Cesium.SceneMode.SCENE3D &&
      !(this._viewer.terrainProvider instanceof Cesium.EllipsoidTerrainProvider)
    ) {
      const ray = scene.camera.getPickRay(windowPosition)
      surfacePosition = ray && scene.globe.pick(ray, scene)
    } else {
      surfacePosition = scene.camera.pickEllipsoid(
        windowPosition,
        Cesium.Ellipsoid.WGS84
      )
    }
    return {
      windowPosition,
      position,
      wgs84Position: this._cartesianToWGS84(position),
      surfacePosition,
      wgs84SurfacePosition: this._cartesianToWGS84(surfacePosition),
    }
  }

  /**
   * Samples coordinates and the frontmost object at the same canvas pixel.
   * @param position Pointer coordinates in CSS pixels relative to the canvas.
   * @returns The pointer sample including the raw Cesium pick.
   */
  _getMouseInfo(position: C.Cartesian2) {
    const windowPosition = this._adjustPosition(position)
    return {
      ...this._getMousePosition(windowPosition),
      target: this._viewer.scene.pick(windowPosition) as unknown,
    }
  }

  /**
   * Resolves SDK identifiers on entities, primitives and tilesets.
   * @param target Raw Cesium pick, possibly absent.
   * @returns The owning object, SDK identifiers and optional tile feature.
   */
  _getTargetObject(target: unknown) {
    const pick = target as { id?: unknown; primitive?: unknown } | undefined
    const feature = target instanceof Cesium.Cesium3DTileFeature ? target : null
    const object =
      pick?.id instanceof Cesium.Entity
        ? pick.id
        : (feature?.tileset ?? pick?.primitive)
    const owner = object as { overlayId?: string; layerId?: string } | undefined
    return {
      overlayId: owner?.overlayId,
      layerId: owner?.layerId,
      object,
      feature,
    }
  }

  /**
   * Resolves SDK owners and refreshes legacy attributes for distinct hits.
   * @param target Raw Cesium pick.
   * @param seen Overlays already sampled at this pixel, skipped for attribute updates.
   * @returns SDK owners and feature metadata for this specific target.
   */
  _getTargetInfo(target: unknown, seen?: Set<Overlay>) {
    const { overlayId, layerId, feature } = this._getTargetObject(target)
    const layer = layerId
      ? this._viewer.getLayers().find((item) => item.layerId === layerId)
      : null
    const overlay =
      overlayId && layer?.getOverlay ? layer.getOverlay(overlayId) : null
    const instanceId = (target as { instanceId?: unknown } | undefined)
      ?.instanceId
    const featureProperties =
      overlay && !seen?.has(overlay)
        ? this._getFeatureProperties(overlay, feature)
        : undefined
    return { target, layer, overlay, feature, instanceId, featureProperties }
  }

  /**
   * Collects each underlying overlay once in Cesium pick order.
   * @param windowPosition Scale-adjusted canvas coordinates in pixels.
   * @param exclude Frontmost overlay already receiving the event.
   * @returns Distinct underlying hits with their own raw targets.
   */
  _getDrillInfos(windowPosition: C.Cartesian2, exclude: Overlay): PickInfo[] {
    const hits: PickInfo[] = []
    const seen = new Set([exclude])
    for (const target of this._viewer.scene.drillPick(windowPosition)) {
      const hit = this._getTargetInfo(target, seen)
      if (!hit.overlay || seen.has(hit.overlay)) continue
      seen.add(hit.overlay)
      hits.push(hit)
    }
    return hits
  }

  /**
   * Copies tile properties while preserving application-owned attributes.
   * @param overlay Owner whose legacy attributes reflect the latest feature.
   * @param feature Picked tile feature, or null for an ordinary pick.
   * @returns A separate property snapshot for feature events, otherwise undefined.
   */
  _getFeatureProperties(
    overlay: Overlay,
    feature: C.Cesium3DTileFeature | null
  ) {
    const attr = overlay.attr
    const previous = this._featureAttrs.get(attr)
    if (previous) {
      for (const [key, value] of previous) {
        if (Object.is(attr[key], value)) Reflect.deleteProperty(attr, key)
      }
      this._featureAttrs.delete(attr)
    }
    if (!feature) return undefined
    const properties: [string, unknown][] = []
    const added = new Map<string, unknown>()
    for (const key of feature.getPropertyIds()) {
      const value: unknown = feature.getProperty(key)
      properties.push([key, value])
      if (!(key in attr) && Reflect.set(attr, key, value)) added.set(key, value)
    }
    this._featureAttrs.set(attr, added)
    return Object.fromEntries(properties)
  }

  /**
   * Delivers a payload to the listeners registered on one event host.
   * @param host Overlay, layer or viewer event dispatcher.
   * @param type SDK event identifier.
   * @param payload Pointer or wheel event data.
   * @returns Whether a listener received the event.
   */
  _dispatchEvent(
    host: Event | undefined,
    type: EventKey,
    payload: unknown
  ): boolean {
    const event = host?.getEvent(type)
    if (!event?.numberOfListeners) return false
    event.raiseEvent(payload)
    return true
  }

  /**
   * Dispatches the primary hit, underlying hits and then parent listeners.
   * @param type SDK pointer event identifier.
   * @param info Pointer sample with resolved owners.
   * @param drilled Underlying hits in front-to-back order.
   * @param primary Whether this hit can forward the event to the viewer.
   */
  _raiseEvent(
    type: EventKey,
    info: PointerHit,
    drilled: PickInfo[] = [],
    primary: boolean = true
  ): void {
    const { overlay, layer } = info
    const payload = { ...info }
    let handled = this._dispatchEvent(overlay?.overlayEvent, type, payload)
    for (const hit of drilled) {
      this._raiseEvent(type, { ...info, ...hit }, [], false)
    }
    if (!handled || this._enableEventPropagation) {
      handled = this._dispatchEvent(layer?.layerEvent, type, payload)
    }
    if (primary && (!handled || this._enableEventPropagation)) {
      this._dispatchEvent(this._viewer.viewerEvent, type, payload)
    }
  }

  /**
   * Picks and dispatches a button press, release or click.
   * @param type Cesium button event identifier.
   * @param movement Pointer coordinates in canvas pixels.
   * @returns False when coordinates are missing.
   */
  _handlePositionEvent(
    type: EventKey,
    movement: C.ScreenSpaceEventHandler.PositionedEvent
  ) {
    if (!movement?.position) return false
    const sample = this._getMouseInfo(movement.position)
    const info = { ...sample, ...this._getTargetInfo(sample.target) }
    const drilled = info.overlay?.allowDrillPicking
      ? this._getDrillInfos(info.windowPosition, info.overlay)
      : []
    this._raiseEvent(type, info, drilled)
  }

  /**
   * Compares hover sets and reports exits at the last valid sample before entries.
   * @param info Current pointer sample, omitted when leaving the canvas.
   */
  _handleMouseOver(info?: PointerHit): void {
    const previous = this._selected
    if (!info?.overlay && !previous.size) return
    const current = new Map<Overlay, PointerHit>()
    if (info?.overlay) {
      current.set(info.overlay, info)
      if (info.overlay.allowDrillPicking) {
        for (const hit of this._getDrillInfos(
          info.windowPosition,
          info.overlay
        )) {
          if (hit.overlay) current.set(hit.overlay, { ...info, ...hit })
        }
      }
    }
    this._selected = current
    for (const [overlay, last] of previous) {
      if (!current.has(overlay)) {
        this._raiseEvent(MouseEventType.MOUSE_OUT, last)
      }
    }
    for (const [overlay, next] of current) {
      if (!previous.has(overlay)) {
        this._raiseEvent(MouseEventType.MOUSE_OVER, next)
      }
    }
  }

  /** Clears hover samples and restores the previous inline canvas cursor. */
  _resetPointer(): void {
    this._selected.clear()
    if (this._cursor !== undefined) {
      this._viewer.canvas.style.cursor = this._cursor
      this._cursor = undefined
    }
  }

  /** Ends active hover sessions when the pointer leaves the canvas. */
  _mouseLeaveHandler: () => void = () => {
    this._handleMouseOver()
    this._resetPointer()
  }

  /**
   * Publishes movement coordinates and optionally tracks hovered objects.
   * @param movement Start and end coordinates in canvas pixels.
   * @returns False when the end position is missing.
   */
  _mouseMoveHandler(movement: C.ScreenSpaceEventHandler.MotionEvent) {
    if (!movement?.endPosition) return false
    const sample: MouseInfo = this._enableMouseMovePick
      ? this._getMouseInfo(movement.endPosition)
      : this._getMousePosition(this._adjustPosition(movement.endPosition))
    if (this._enableMouseMovePick) {
      const style = this._viewer.canvas.style
      this._cursor ??= style.cursor
      style.cursor = sample.target ? 'pointer' : 'default'
    }
    const info = { ...sample, ...this._getTargetInfo(sample.target) }
    this._raiseEvent(MouseEventType.MOUSE_MOVE, info)
    if (this._enableMouseMovePick && this._enableMouseOver) {
      this._handleMouseOver(info)
    }
  }

  /**
   * Forwards the wheel delta without attempting a scene pick.
   * @param movement Wheel delta in pixels.
   */
  _mouseWheelHandler(movement: number): void {
    this._dispatchEvent(this._viewer.viewerEvent, MouseEventType.WHEEL, {
      ...this._getTargetInfo(undefined),
      movement,
    })
  }

  /** Restores the cursor and unregisters canvas and Cesium input listeners. */
  destroy(): void {
    if (this._handler.isDestroyed()) return
    this._viewer.canvas.removeEventListener(
      'mouseleave',
      this._mouseLeaveHandler
    )
    this._resetPointer()
    this._handler.destroy()
  }
}

export default MouseEvent
