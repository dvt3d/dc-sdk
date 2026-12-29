/**
 * @Author : Caven Chen
 */

import type Viewer from '../viewer/Viewer'
import { Cesium } from '../../libs'
import { Layer } from '../layer'
import State from '../state/State'
import Field from './Field'
import WindCanvas from './WindCanvas'

const DEF_OPTS = {
  globalAlpha: 0.9,
  lineWidth: 1,
  colorScale: '#fff',
  velocityScale: 1 / 25,
  maxAge: 90,
  paths: 800,
  frameRate: 20,
  useCoordsDraw: true,
  gpet: true,
}

/** Adds wind layer data to the scene. */
class WindLayer extends Layer {
  /** Configuration applied to the current session. */
  _options: Record<string, any>

  /** Data used by WindLayer. */
  _data?: Field

  /** Canvas used to draw the layer. */
  _canvas!: HTMLCanvasElement

  /**
   * Initializes WindLayer.
   * @param id Application identifier.
   * @param options Configuration options.
   */
  constructor(id?: string, options: Record<string, any> = {}) {
    super(id)
    this._options = {
      ...DEF_OPTS,
      ...options,
    }
    this._data = undefined
    this._canvas = document.createElement('canvas')
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this wind layer.
   * @returns Registered type identifier.
   */
  get type(): string {
    return Layer.getLayerType('wind')
  }

  /**
   * Updates the visibility flag for this wind layer.
   * @param show Visibility flag.
   */
  set show(show: boolean) {
    this._show = show
    this._canvas.style.visibility = show ? 'visible' : 'hidden'
  }

  /**
   * Returns the visibility flag for this wind layer.
   * @returns Visibility flag.
   */
  get show(): boolean {
    return this._show
  }

  /**
   * Formats data for WindLayer.
   * @param data Input data.
   * @returns A wind field built from the horizontal velocity components.
   */
  _formatData(data: Array<{ header: Record<string, number>; data: number[] }>) {
    let uComp
    let vComp
    for (const record of data) {
      switch (
        record.header.parameterCategory +
        ',' +
        record.header.parameterNumber
      ) {
        case '1,2':
        case '2,2':
          uComp = record
          break
        case '1,3':
        case '2,3':
          vComp = record
          break
      }
    }
    if (!vComp || !uComp) {
      return undefined
    }
    let header = uComp.header
    return new Field({
      xmin: header.lo1,
      ymin: header.la1,
      xmax: header.lo2,
      ymax: header.la2,
      deltaX: header.dx,
      deltaY: header.dy,
      cols: header.nx,
      rows: header.ny,
      us: uComp.data,
      vs: vComp.data,
    })
  }

  /**
   * Mounts canvas for WindLayer.
   */
  _mountCanvas(): void {
    if (!this._viewer || !this._canvas) {
      return
    }
    this._canvas.style.cssText =
      'position:absolute; left:0; top:0;user-select:none;pointer-events: none;'
    this._canvas.className = 'dc-wind-layer'
    const { width, height } = this._viewer.canvas
    this._canvas.width = width
    this._canvas.height = height
    this._canvas.style.width = width + 'px'
    this._canvas.style.height = height + 'px'
    this._viewer.layerContainer.appendChild(this._canvas)
  }

  /**
   * Runs after attachment to initialize resources that depend on the parent.
   */
  _addedHook(): void {
    let scene = this._viewer.scene
    let camera = this._viewer.camera
    let ellipsoid = Cesium.Ellipsoid.WGS84
    /**
     * Provides intersects coordinate for WindLayer.
     * @param coordinate Coordinate.
     */
    this._delegate.intersectsCoordinate = (coordinate: any) => {
      if (scene.mode === Cesium.SceneMode.SCENE3D) {
        let occluder = new Cesium.EllipsoidalOccluder(
          ellipsoid,
          camera.position
        )
        let point = Cesium.Cartesian3.fromDegrees(coordinate[0], coordinate[1])
        return occluder.isPointVisible(point)
      } else if (scene.mode === Cesium.SceneMode.SCENE2D) {
        return !(coordinate[0] === -180 || coordinate[0] === 180)
      }
      return true
    }

    /**
     * Projects geographic wind coordinates to CSS pixels.
     * @param coordinate Coordinate.
     */
    this._delegate.project = (coordinate: any) => {
      let position = Cesium.Cartesian3.fromDegrees(coordinate[0], coordinate[1])
      let coord = Cesium.SceneTransforms.worldToWindowCoordinates(
        scene,
        position
      )
      return coord && [coord.x, coord.y]
    }

    /**
     * Picks a geographic position from a wind canvas pixel.
     * @param pixel Pixel.
     */
    this._delegate.unProject = (pixel: number[]) => {
      let pick = new Cesium.Cartesian2(pixel[0], pixel[1])
      let cartesian = undefined
      if (scene.mode === Cesium.SceneMode.SCENE3D) {
        const ray = camera.getPickRay(pick)
        cartesian = ray && scene.globe.pick(ray, scene)
      } else {
        cartesian = scene.camera.pickEllipsoid(pick, ellipsoid)
      }
      if (!cartesian) {
        return null
      }
      let cartographic = ellipsoid.cartesianToCartographic(cartesian)
      let lat = Cesium.Math.toDegrees(cartographic.latitude)
      let lng = Cesium.Math.toDegrees(cartographic.longitude)
      return [lng, lat]
    }
  }

  /**
   * Attaches the underlying objects to their parent and updates the lifecycle state.
   * @param viewer Owning viewer.
   */
  _onAdd(viewer: Viewer): void {
    this._viewer = viewer
    this._mountCanvas()
    const ctx = this._canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D context is unavailable')
    if (!this._delegate) {
      this._delegate = new WindCanvas(ctx)
      this._delegate.setOptions(this._options)
      this._addedHook()
    }
    if (this._data) {
      this._delegate.setData(this._data)
      this._delegate.prerender()
      this._delegate.render()
    }
  }

  /**
   * Detaches the underlying objects and updates the lifecycle state.
   */
  _onRemove(): void {
    if (this._delegate) {
      this._delegate.stop()
    }
    if (this._canvas) {
      this._viewer.layerContainer.removeChild(this._canvas)
    }
  }

  /**
   * Configures data for WindLayer.
   * @param data Input data.
   * @param options Configuration options.
   * @returns This instance for chaining.
   */
  setData(
    data: Field | Array<{ header: Record<string, number>; data: number[] }>,
    options?: Record<string, any>
  ): this {
    if (data instanceof Field && data.checkFields()) {
      this._data = data
    } else if (Array.isArray(data)) {
      this._data = this._formatData(data)
    }
    if (this._delegate) {
      this._delegate.setData(this._data)
      if (options) {
        this._options = {
          ...this._options,
          ...options,
        }
        this._delegate.setOptions(this._options)
      }
      this._delegate.prerender()
      this._delegate.render()
    }
    return this
  }

  /**
   * Configures options for WindLayer.
   * @param options Configuration options.
   * @returns This instance for chaining.
   */
  setOptions(options: Record<string, any>): this {
    this._options = {
      ...this._options,
      ...options,
    }
    if (this._delegate) {
      this._delegate.setOptions(this._options)
      this._delegate.prerender()
      this._delegate.render()
    }
    return this
  }
}

Layer.registerType('wind')

export default WindLayer
