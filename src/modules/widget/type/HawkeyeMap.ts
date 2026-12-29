/**
 * @Author : Caven Chen
 */

import { Cesium } from '../../../libs'
import State from '../../state/State'
import { Util, DomUtil } from '../../utils'
import { SceneEventType } from '../../event'
import Widget from '../Widget'

/** Installs the hawkeye map control on a viewer. */
class HawkeyeMap extends Widget {
  /** Map used by HawkeyeMap. */
  _map: any

  /**
   * Initializes HawkeyeMap.
   */
  constructor() {
    super()
    this._wrapper = DomUtil.create('div', 'widget hawkeye-map', null)
    this._wrapper.setAttribute('id', Util.uuid())
    this._map = undefined
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this hawkeye map.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Widget.getWidgetType('hawkeye_map')
  }

  /**
   * Builds the DOM content shown inside the widget container.
   */
  _mountContent(): void {
    let map = new Cesium.CesiumWidget(this._wrapper, {
      sceneMode: Cesium.SceneMode.SCENE2D,
      creditContainer: document.createElement('div'),
      creditViewport: document.createElement('div'),
      baseLayer: false,
    })
    map.imageryLayers.removeAll()
    map.canvas.parentElement!.className = 'viewer-canvas'
    Util.merge(map.scene.screenSpaceCameraController, {
      enableRotate: false,
      enableTranslate: false,
      enableZoom: false,
      enableTilt: false,
      enableLook: false,
      maximumZoomDistance: 40489014.0,
    })
    this._map = map
    this._ready = true
  }

  /**
   * Subscribes to the input and scene events required while active.
   */
  _bindEvent(): void {
    this._viewer.on(SceneEventType.CAMERA_CHANGED, this._syncMap, this)
  }

  /**
   * Detaches the listeners installed for the active session.
   */
  _unbindEvent(): void {
    this._viewer.off(SceneEventType.CAMERA_CHANGED, this._syncMap, this)
  }

  /**
   * Connects the widget to the viewer during installation.
   */
  _installHook(): void {
    const self = this
    Object.defineProperty(this._viewer, 'hawkeyeMap', {
      /**
       * Resolves the property from the installed widget instance.
       * @returns This instance for chaining.
       */
      get() {
        return self
      },
    })
    this._viewer.camera.percentageChanged = 0.01
  }

  /**
   * Aligns the overview map with the main camera.
   * @returns False when the operation stops before completion.
   */
  _syncMap() {
    let viewCenter = new Cesium.Cartesian2(
      Math.floor(this._viewer.canvas.clientWidth / 2),
      Math.floor(this._viewer.canvas.clientHeight / 2)
    )
    let worldPosition = this._viewer.scene.camera.pickEllipsoid(viewCenter)
    if (!worldPosition) {
      return false
    }
    let distance = Cesium.Cartesian3.distance(
      worldPosition,
      this._viewer.scene.camera.positionWC
    )
    this._map.scene.camera.lookAt(
      worldPosition,
      new Cesium.Cartesian3(0.0, 0.0, distance)
    )
  }

  /**
   * Adds base layer for HawkeyeMap.
   * @param baseLayer Base layer.
   * @returns This instance for chaining.
   */
  addBaseLayer(
    baseLayer:
      | import('../../../types').BaseLayerSource
      | import('../../../types').BaseLayerSource[]
  ): this {
    if (!this._map || !this._enable) {
      return this
    }
    if (baseLayer) {
      this._map.imageryLayers.removeAll()
      if (!Array.isArray(baseLayer)) {
        baseLayer = [baseLayer]
      }
      baseLayer.forEach((item: any) => {
        this._map.imageryLayers.add(
          Cesium.ImageryLayer.fromProviderAsync(item, {})
        )
      })
    }
    return this
  }
}

Widget.registerType('hawkeye_map')

export default HawkeyeMap
