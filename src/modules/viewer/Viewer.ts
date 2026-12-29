/**
 * @Author: Caven
 * @Date: 2019-12-27 17:13:24
 */

import type * as C from 'cesium'
import type LayerGroup from '../layer/LayerGroup'
import type Layer from '../layer/Layer'
import type {
  ViewerOptions,
  CameraTarget,
  ViewerPlugin,
  PositionLike,
  EventKey,
  EventCallback,
} from '../../types'
import printCopyright from '../../copyright/cmdOut'
import { Cesium } from '../../libs'
import { getParam } from '../../global-api'
import Parse from '../parse/Parse'
import {
  LayerGroupEventType,
  LayerEventType,
  MouseEvent,
  ViewerEvent,
  SceneEvent,
} from '../event'
import { ViewerOption, CameraOption } from '../option'
import { Util, DomUtil } from '../utils'
import { Transform } from '../transform'
import createWidgets from '../widget'
import createTools from '../tools'
import { BaseLayerPicker } from '../exts'

const DEF_OPTS = {
  baseLayer: false as const,
  shouldAnimate: true,
}

/** Tools and widgets installed when a viewer is constructed. */
interface Viewer
  extends ReturnType<typeof createWidgets>, ReturnType<typeof createTools> {}

/** Owns a Cesium scene, its input handlers, widgets and layer collections. */
class Viewer {
  /** Prevents a second teardown of the Cesium widget. */
  _destroyed: boolean = false

  /** Cesium widget or existing viewer that owns the scene. */
  _delegate: C.CesiumWidget | C.Viewer

  /** Translates Cesium input into SDK pick events. */
  _mouseEvent: MouseEvent

  /** Dispatches viewer input and layer events. */
  _viewerEvent: ViewerEvent

  /** Subscribes to native Cesium scene events. */
  _sceneEvent: SceneEvent

  /** Applies viewer and scene settings. */
  _viewerOption: ViewerOption

  /** Applies camera constraints and controls. */
  _cameraOption: CameraOption

  /** Host for viewer controls and popups. */
  _widgetContainer: HTMLElement

  /** Host for HTML and canvas layers. */
  _layerContainer: HTMLElement

  /** Controls the currently visible base imagery. */
  _baseLayerPicker: BaseLayerPicker

  /** Layer groups indexed by application ID. */
  _layerGroupCache: Record<string, LayerGroup>

  /** Layers indexed first by type and then by application ID. */
  _layerCache: Record<string, Record<string, Layer>>

  /**
   * Initializes Viewer with its Cesium Widget instance.
   * @param container Host element.
   * @param options Configuration options.
   */
  constructor(
    container: string | C.CesiumWidget | C.Viewer,
    options: ViewerOptions = {}
  ) {
    printCopyright()
    if (
      !container ||
      (typeof container === 'string' && !document.getElementById(container))
    ) {
      throw new Error('Viewer: the container is empty')
    }
    if (container instanceof HTMLElement) {
      throw new Error('Viewer: not support the type container')
    }

    if (typeof container === 'string') {
      const baseUrl = getParam('baseUrl')
      baseUrl && Cesium.buildModuleUrl.setBaseUrl(baseUrl) // Initialize the Cesium_BASE_URL
    }

    this._delegate =
      typeof container !== 'string'
        ? container
        : new Cesium.CesiumWidget(container, {
            ...DEF_OPTS,
            creditContainer: document.createElement('div'),
            creditViewport: document.createElement('div'),
            ...options,
          }) // Initialize the viewer
    this._delegate.canvas.parentElement!.className = 'viewer-canvas' //re-name the default class

    /**
     *  Registers events
     */
    this._mouseEvent = new MouseEvent(this, options) // Register global mouse events
    this._viewerEvent = new ViewerEvent() // Register viewer events
    this._sceneEvent = new SceneEvent(this) // Register scene events

    this._viewerOption = new ViewerOption(this) // Initialize the viewer option
    this._cameraOption = new CameraOption(this) // Initialize the camera option

    /**
     * Registers Container
     *
     */
    this._widgetContainer = DomUtil.create(
      'div',
      'viewer-widgets',
      typeof container === 'string'
        ? document.getElementById(container)
        : this._delegate.container
    ) //Register the widgets container

    this._layerContainer = DomUtil.create(
      'div',
      'viewer-layers',
      typeof container === 'string'
        ? document.getElementById(container)
        : this._delegate.container
    ) //Register the layers container

    this._baseLayerPicker = new BaseLayerPicker({
      globe: this._delegate.scene.globe,
    }) //Initialize the baseLayer picker

    this._layerGroupCache = Object.create(null)
    this._layerCache = Object.create(null)

    /**
     * Registers default widgets
     */
    Object.values(createWidgets()).forEach((widget) => this._use(widget))

    /**
     * Registers default tools
     */
    Object.values(createTools()).forEach((tool) => this._use(tool))
  }

  /**
   * Returns the underlying Cesium object for this viewer.
   * @returns Underlying Cesium object.
   */
  get delegate(): C.CesiumWidget | C.Viewer {
    return this._delegate
  }

  /**
   * Returns the host element for this viewer.
   * @returns Host element.
   */
  get container(): Element {
    return this._delegate.container
  }

  /**
   * Returns the widget container for this viewer.
   * @returns Widget container.
   */
  get widgetContainer(): HTMLElement {
    return this._widgetContainer
  }

  /**
   * Returns the layer container for this viewer.
   * @returns Layer container.
   */
  get layerContainer(): HTMLElement {
    return this._layerContainer
  }

  /**
   * Returns the Cesium scene for this viewer.
   * @returns Cesium scene.
   */
  get scene(): C.Scene {
    return this._delegate.scene
  }

  /**
   * Returns the scene camera for this viewer.
   * @returns Scene camera.
   */
  get camera(): C.Camera {
    return this._delegate.camera
  }

  /**
   * Returns the rendering canvas for this viewer.
   * @returns Rendering canvas.
   */
  get canvas(): HTMLCanvasElement {
    return this._delegate.scene.canvas
  }

  /**
   * Returns the data sources for this viewer.
   * @returns Data sources.
   */
  get dataSources(): C.DataSourceCollection {
    return this._delegate.dataSources
  }

  /**
   * Returns the imagery layers for this viewer.
   * @returns Imagery layers.
   */
  get imageryLayers(): C.ImageryLayerCollection {
    return this._delegate.imageryLayers
  }

  /**
   * Returns the terrain provider for this viewer.
   * @returns Terrain provider.
   */
  get terrainProvider(): C.TerrainProvider {
    return this._delegate.terrainProvider
  }

  /**
   * Returns the entities for this viewer.
   * @returns Entities.
   */
  get entities(): C.EntityCollection {
    return this._delegate.entities
  }

  /**
   * Returns the post process stages for this viewer.
   * @returns Post process stages.
   */
  get postProcessStages(): C.PostProcessStageCollection {
    return this._delegate.scene.postProcessStages
  }

  /**
   * Returns the simulation clock for this viewer.
   * @returns Simulation clock.
   */
  get clock(): C.Clock {
    return this._delegate.clock
  }

  /**
   * Returns the viewer event for this viewer.
   * @returns Viewer event.
   */
  get viewerEvent(): ViewerEvent {
    return this._viewerEvent
  }

  /**
   * Returns the camera location and orientation for this viewer.
   * @returns Camera location and orientation.
   */
  get cameraPosition(): import('..').Position {
    let position = Transform.transformCartographicToWGS84(
      this.camera?.positionCartographic
    )
    if (position) {
      position.heading = Cesium.Math.toDegrees(this.camera?.heading ?? 0)
      position.pitch = Cesium.Math.toDegrees(this.camera?.pitch ?? 0)
      position.roll = Cesium.Math.toDegrees(this.camera?.roll ?? 0)
    }
    return position
  }

  /**
   * Returns the resolution for this viewer.
   * @returns Resolution.
   */
  get resolution(): number {
    let width = this.scene.canvas.width
    let height = this.scene.canvas.height
    let min = Transform.transformWindowToWGS84(
      new Cesium.Cartesian2((width / 2) | 0, height - 1),
      this
    )
    let max = Transform.transformWindowToWGS84(
      new Cesium.Cartesian2((1 + width / 2) | 0, height - 1),
      this
    )
    if (!min || !max) {
      return 1
    }
    return Math.abs(min.lng - max.lng)
  }

  /**
   * Returns the visible geographic extent for this viewer.
   * @returns Visible geographic extent.
   */
  get viewBounds(): C.Rectangle {
    let width = this.scene.canvas.width
    let height = this.scene.canvas.height
    let min = Transform.transformWindowToWGS84(
      new Cesium.Cartesian2(0, height),
      this
    )
    let max = Transform.transformWindowToWGS84(
      new Cesium.Cartesian2(width, 0),
      this
    )
    if (!min || !max) {
      return Cesium.Rectangle.MAX_VALUE
    }
    return Cesium.Rectangle.fromDegrees(min.lng, min.lat, max.lng, max.lat)
  }

  /**
   * Returns the current zoom level for this viewer.
   * @returns Current zoom level.
   */
  get zoom(): number {
    let height = this.camera.positionCartographic.height
    let A = 40487.57
    let B = 0.00007096758
    let C = 91610.74
    let D = -40467.74
    return Math.round(D + (A - D) / (1 + Math.pow(height / C, B)))
  }

  /**
   * Updates the event propagation flag for this viewer.
   * @param enableEventPropagation Event propagation flag.
   */
  set enableEventPropagation(enableEventPropagation: boolean) {
    this._mouseEvent.enableEventPropagation = enableEventPropagation
  }

  /**
   * Returns the event propagation flag for this viewer.
   * @returns Event propagation flag.
   */
  get enableEventPropagation(): boolean {
    return this._mouseEvent.enableEventPropagation
  }

  /**
   * Updates the hover detection flag for this viewer.
   * @param enableMouseOver Hover detection flag.
   */
  set enableMouseOver(enableMouseOver: boolean) {
    this._mouseEvent.enableMouseOver = enableMouseOver
  }

  /**
   * Returns the hover detection flag for this viewer.
   * @returns Hover detection flag.
   */
  get enableMouseOver(): boolean {
    return this._mouseEvent.enableMouseOver
  }

  /**
   * Updates the flag for picking during pointer movement for this viewer.
   * @param enableMouseMovePick Flag for picking during pointer movement.
   */
  set enableMouseMovePick(enableMouseMovePick: boolean) {
    this._mouseEvent.enableMouseMovePick = enableMouseMovePick
  }

  /**
   * Returns the flag for picking during pointer movement for this viewer.
   * @returns Flag for picking during pointer movement.
   */
  get enableMouseMovePick(): boolean {
    return this._mouseEvent.enableMouseMovePick
  }

  /**
   * Adds a plugin.
   * @param plugin Plugin.
   * @returns This instance for chaining.
   */
  _use(plugin: ViewerPlugin): this {
    if (plugin && plugin.install) {
      plugin.install(this)
    }
    return this
  }

  /**
   * Adds layer group for Viewer.
   * @param layerGroup Group of layers.
   */
  _addLayerGroup(layerGroup: LayerGroup): void {
    if (
      layerGroup?.layerGroupEvent &&
      // eslint-disable-next-line no-prototype-builtins
      !Object.prototype.hasOwnProperty.call(
        this._layerGroupCache,
        layerGroup.id
      )
    ) {
      layerGroup.layerGroupEvent.fire(LayerGroupEventType.ADD, this)
      this._layerGroupCache[layerGroup.id] = layerGroup
    }
  }

  /**
   * Removes layer group for Viewer.
   * @param layerGroup Group of layers.
   */
  _removeLayerGroup(layerGroup: LayerGroup): void {
    if (
      layerGroup?.layerGroupEvent &&
      // eslint-disable-next-line no-prototype-builtins
      Object.prototype.hasOwnProperty.call(this._layerGroupCache, layerGroup.id)
    ) {
      layerGroup.layerGroupEvent.fire(LayerGroupEventType.REMOVE, this)
      delete this._layerGroupCache[layerGroup.id]
    }
  }

  /**
   * Adds layer for Viewer.
   * @param layer Target layer.
   */
  _addLayer(layer: Layer): void {
    !this._layerCache[layer.type] &&
      (this._layerCache[layer.type] = Object.create(null))
    // eslint-disable-next-line no-prototype-builtins
    if (
      !Object.prototype.hasOwnProperty.call(
        this._layerCache[layer.type] || {},
        layer.id
      )
    ) {
      layer.fire(LayerEventType.ADD, this)
      this._layerCache[layer.type][layer.id] = layer
    }
  }

  /**
   * Removes layer for Viewer.
   * @param layer Target layer.
   */
  _removeLayer(layer: Layer): void {
    // eslint-disable-next-line no-prototype-builtins
    if (
      Object.prototype.hasOwnProperty.call(
        this._layerCache[layer.type] || {},
        layer.id
      )
    ) {
      layer.fire(LayerEventType.REMOVE, this)
      delete this._layerCache[layer.type][layer.id]
    }
  }

  /**
   * Sets viewer options.
   * @param options Configuration options.
   * @returns This instance for chaining.
   */
  setOptions(options: Record<string, any>): this {
    this._viewerOption.setOptions(options)
    return this
  }

  /**
   * Sets camera pitch range.
   * @param min Lower bound.
   * @param max Upper bound.
   * @returns This instance for chaining.
   */
  setPitchRange(min: number = -90, max: number = -20): this {
    this._cameraOption.setPitchRange(min, max)
    return this
  }

  /**
   * Changes Scene Mode，2：2D，2.5：2.5D，3：3D.
   * @param sceneMode Scene mode.
   * @param duration Duration.
   * @returns This instance for chaining.
   */
  changeSceneMode(sceneMode: C.SceneMode | 2.5, duration: number = 0): this {
    if (sceneMode === 2) {
      this._delegate.scene.morphTo2D(duration)
    } else if (sceneMode === 3) {
      this._delegate.scene.morphTo3D(duration)
    } else if (sceneMode === 2.5) {
      this._delegate.scene.morphToColumbusView(duration)
    }
    return this
  }

  /**
   * Changes Mouse Mode，0：Default，1: Change the tiltEventTypes to CameraEventType.RIGHT_DRAG.
   * @param mouseMode Mouse mode.
   * @returns This instance for chaining.
   */
  changeMouseMode(mouseMode: number): this {
    this._cameraOption.changeMouseMode(mouseMode)
    return this
  }

  /**
   * Configures terrain for Viewer.
   * @param terrain Terrain.
   * @returns This instance for chaining.
   */
  setTerrain(terrain?: Promise<C.TerrainProvider> | C.TerrainProvider): this {
    this._delegate.scene.setTerrain(
      new Cesium.Terrain(
        Promise.resolve(terrain || new Cesium.EllipsoidTerrainProvider())
      )
    )
    return this
  }

  /**
   * Adds the baseLayer .
   * @param baseLayer Base layer.
   * @param options Configuration options.
   * @returns This instance for chaining.
   */
  addBaseLayer(
    baseLayer:
      | import('../../types').BaseLayerSource
      | import('../../types').BaseLayerSource[],
    options: Record<string, any> = {}
  ): this {
    if (!baseLayer) {
      return this
    }
    this._baseLayerPicker.addImageryLayer(baseLayer, options)
    if (!this._baseLayerPicker.selectedImageryLayer) {
      this._baseLayerPicker.changeImageryLayer(0)
    }
    this['mapSwitch'] && this['mapSwitch'].addMap(options)
    return this
  }

  /**
   * Changes the current globe display of the baseLayer.
   * @param index Index.
   * @returns This instance for chaining.
   */
  changeBaseLayer(index: number): this {
    this._baseLayerPicker.changeImageryLayer(index)
    return this
  }

  /**
   * Retrieves imagery layer info for Viewer.
   * @param windowPosition Window position.
   * @returns A promise for the picked features when the cursor intersects the globe.
   */
  getImageryLayerInfo(windowPosition: C.Cartesian2) {
    let ray = this._delegate.camera.getPickRay(windowPosition)
    if (!ray) return undefined
    return this._delegate.imageryLayers.pickImageryLayerFeatures(
      ray,
      this._delegate.scene
    )
  }

  /**
   * Adds layer group for Viewer.
   * @param layerGroup Group of layers.
   * @returns This instance for chaining.
   */
  addLayerGroup(layerGroup: LayerGroup): this {
    this._addLayerGroup(layerGroup)
    return this
  }

  /**
   * Removes layer group for Viewer.
   * @param layerGroup Group of layers.
   * @returns This instance for chaining.
   */
  removeLayerGroup(layerGroup: LayerGroup): this {
    this._removeLayerGroup(layerGroup)
    return this
  }

  /**
   * Retrieves layer group for Viewer.
   * @param id Application identifier.
   * @returns The group registered under the given identifier.
   */
  getLayerGroup(id: string): LayerGroup | undefined {
    return this._layerGroupCache[id] || undefined
  }

  /**
   * Add a layer.
   * @param layer Target layer.
   * @returns This instance for chaining.
   */
  addLayer(layer: Layer): this {
    this._addLayer(layer)
    return this
  }

  /**
   * Removes a layer.
   * @param layer Target layer.
   * @returns This instance for chaining.
   */
  removeLayer(layer: Layer): this {
    this._removeLayer(layer)
    return this
  }

  /**
   * Checks to see if the layer is included.
   * @param layer Target layer.
   * @returns Whether the condition is satisfied.
   */
  hasLayer(layer: Layer): boolean {
    // eslint-disable-next-line no-prototype-builtins
    return Object.prototype.hasOwnProperty.call(
      this._layerCache[layer.type] || {},
      layer.id
    )
  }

  /**
   * Finds the first layer with the requested application identifier.
   * @param id Application identifier.
   * @returns The matching layer, or undefined if the identifier is absent.
   */
  getLayer(id: string): Layer | undefined {
    for (const group of Object.values(this._layerCache)) {
      if (Object.prototype.hasOwnProperty.call(group, id)) return group[id]
    }
    return undefined
  }

  /**
   * Collects the layers currently registered with the viewer.
   * @returns A snapshot of the layers registered with this viewer.
   */
  getLayers() {
    const result: Layer[] = []
    Object.keys(this._layerCache).forEach((type) => {
      let cache = this._layerCache[type]
      Object.keys(cache).forEach((layerId) => {
        result.push(cache[layerId])
      })
    })
    return result
  }

  /**
   * Iterate through each layer and pass it as an argument to the callback function.
   * @param method Callback invoked for each matching item.
   * @param context Receiver used when invoking the callback.
   * @returns This instance for chaining.
   */
  eachLayer(method: (layer: Layer) => void, context?: unknown): this {
    Object.keys(this._layerCache).forEach((type) => {
      let cache = this._layerCache[type]
      Object.keys(cache).forEach((layerId) => {
        method.call(context, cache[layerId])
      })
    })
    return this
  }

  /**
   * Flies to for Viewer.
   * @param target Target of the operation.
   * @param duration Duration.
   * @returns This instance for chaining.
   */
  flyTo(
    target: CameraTarget | { delegate: CameraTarget },
    duration?: number
  ): this {
    this._delegate.flyTo('delegate' in target ? target.delegate : target, {
      duration,
    })
    return this
  }

  /**
   * Zooms to for Viewer.
   * @param target Target of the operation.
   * @returns This instance for chaining.
   */
  zoomTo(target: CameraTarget | { delegate: CameraTarget }): this {
    this._delegate.zoomTo('delegate' in target ? target.delegate : target)
    return this
  }

  /**
   * Camera fly to a position.
   * @param position Geographic position.
   * @param completeCallback Complete callback.
   * @param duration Duration.
   * @returns This instance for chaining.
   */
  flyToPosition(
    position: PositionLike,
    completeCallback?: () => void,
    duration?: number
  ): this {
    const targetPosition = Parse.parsePosition(position)
    this.camera.flyTo({
      destination: Transform.transformWGS84ToCartesian(targetPosition),
      orientation: {
        heading: Cesium.Math.toRadians(targetPosition.heading),
        pitch: Cesium.Math.toRadians(targetPosition.pitch),
        roll: Cesium.Math.toRadians(targetPosition.roll),
      },
      complete: completeCallback,
      duration: duration,
    })
    return this
  }

  /**
   * Camera zoom to a position.
   * @param position Geographic position.
   * @param completeCallback Complete callback.
   * @returns This instance for chaining.
   */
  zoomToPosition(position: PositionLike, completeCallback?: () => void): this {
    this.flyToPosition(position, completeCallback, 0)
    return this
  }

  /**
   * Camera fly to bounds.
   * @param bounds Bounding rectangle.
   * @param completeCallback Complete callback.
   * @param duration Duration.
   * @returns This instance for chaining.
   * @param orientation Camera heading, pitch and roll in degrees.
   */
  flyToBounds(
    bounds: number[] | string,
    {
      heading = 0,
      pitch = 0,
      roll = 0,
    }: { heading?: number; pitch?: number; roll?: number },
    completeCallback?: () => void,
    duration?: number
  ): this {
    if (!bounds) {
      return this
    }
    if (!Array.isArray(bounds)) {
      bounds = bounds.split(',').map(Number)
    }
    this.camera.flyTo({
      destination: Cesium.Rectangle.fromDegrees(
        bounds[0],
        bounds[1],
        bounds[2],
        bounds[3]
      ),
      orientation: {
        heading: Cesium.Math.toRadians(heading),
        pitch: Cesium.Math.toRadians(pitch),
        roll: Cesium.Math.toRadians(roll),
      },
      complete: completeCallback,
      duration: duration,
    })
    return this
  }

  /**
   * Zooms to bounds for Viewer.
   * @param bounds Bounding rectangle.
   * @param completeCallback Complete callback.
   * @returns This instance for chaining.
   * @param orientation Camera heading, pitch and roll in degrees.
   */
  zoomToBounds(
    bounds: number[] | string,
    {
      heading = 0,
      pitch = 0,
      roll = 0,
    }: { heading?: number; pitch?: number; roll?: number },
    completeCallback?: () => void
  ): this {
    this.flyToBounds(bounds, { heading, pitch, roll }, completeCallback)
    return this
  }

  /**
   * Registers a listener for the requested event type.
   * @param type Registered type identifier.
   * @param callback Callback to invoke.
   * @param context Receiver used when invoking the callback.
   * @returns This instance for chaining.
   */
  on(type: EventKey, callback: EventCallback, context?: unknown): this {
    this._viewerEvent.on(type, callback, context || this)
    this._sceneEvent.on(type, callback, context || this)
    return this
  }

  /**
   * Registers a listener that is removed before its first invocation.
   * @param type Registered type identifier.
   * @param callback Callback to invoke.
   * @param context Receiver used when invoking the callback.
   * @returns This instance for chaining.
   */
  once(type: EventKey, callback: EventCallback, context?: unknown): this {
    this._viewerEvent.once(type, callback, context || this)
    this._sceneEvent.once(type, callback, context || this)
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
    this._viewerEvent.off(type, callback, context || this)
    this._sceneEvent.off(type, callback, context || this)
    return this
  }

  /**
   * Releases resources owned by this instance.
   * @returns This instance for chaining.
   */
  destroy(): this {
    if (this._destroyed) return this
    Object.keys(this._layerCache).forEach((type) => {
      let cache = this._layerCache[type]
      Object.keys(cache).forEach((layerId) => {
        this._removeLayer(cache[layerId])
      })
    })
    this._mouseEvent.destroy()
    this._delegate.destroy()
    this._destroyed = true
    this._layerGroupCache = Object.create(null)
    this._layerCache = Object.create(null)
    this._widgetContainer.remove()
    this._layerContainer.remove()
    return this
  }

  /**
   * Renders the scene and starts downloading a PNG snapshot.
   * @param name File name without an extension. Defaults to scene.
   * @returns This instance for chaining.
   */
  exportScene(name: string = 'scene'): this {
    this.scene.render()
    let canvas = this.canvas
    let image = canvas
      .toDataURL('image/png')
      .replace('image/png', 'image/octet-stream')
    let link = document.createElement('a')
    let blob = Util.dataURLtoBlob(image)
    let objUrl = URL.createObjectURL(blob)
    link.download = `${name || 'scene'}.png`
    link.href = objUrl
    link.click()
    setTimeout(() => URL.revokeObjectURL(objUrl), 0)
    return this
  }

  /**
   * Retrieves offset for Viewer.
   * @returns Offset.
   */
  getOffset() {
    const offset = { x: 0, y: 0 }
    const container = this._delegate?.container as HTMLElement
    if (container) {
      if (container.getBoundingClientRect) {
        const rect = container.getBoundingClientRect()
        offset.x = rect.left
        offset.y = rect.top
      } else {
        offset.x = container.offsetLeft
        offset.y = container.offsetTop
      }
    }
    return offset
  }

  /**
   * Resizes the viewer.
   * @returns This instance for chaining.
   */
  resize(): this {
    this._delegate.resize()
    return this
  }
}

export default Viewer
