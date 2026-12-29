/**
 * @Author: Caven
 * @Date: 2019-12-30 09:24:37
 */

import type Viewer from '../viewer/Viewer'
import { Cesium } from '../../libs'
import { Util } from '../utils'

/** ViewerOption manages viewer option state and operations. */
class ViewerOption {
  /** Viewer that owns the current session. */
  _viewer!: Viewer

  /** Configuration applied to the current session. */
  _options: Record<string, any>

  /**
   * Initializes ViewerOption.
   * @param viewer Owning viewer.
   */
  constructor(viewer: Viewer) {
    this._viewer = viewer
    this._viewer.scene.screenSpaceCameraController.maximumZoomDistance = 40489014.0
    this._options = {}
  }

  /**
   * Sets viewer option.
   * @returns This instance for chaining.
   */
  _setViewerOption(): this {
    this._viewer.scene.shadowMap.enabled = this._options?.shadows ?? false
    this._viewer.delegate.resolutionScale =
      this._options?.resolutionScale || 1.0
    return this
  }

  /**
   * Sets canvas option.
   * @returns This instance for chaining.
   */
  _setCanvasOption(): this {
    this._options.tabIndex &&
      this._viewer.scene.canvas.setAttribute('tabIndex', this._options.tabIndex)
    return this
  }

  /**
   * Sets scene option.
   * @returns This instance for chaining.
   */
  _setSceneOption(): this {
    let scene = this._viewer.scene

    if (scene.skyAtmosphere)
      scene.skyAtmosphere.show = this._options.showAtmosphere ?? true

    if (scene.sun) scene.sun.show = this._options.showSun ?? true

    if (scene.moon) scene.moon.show = this._options.showMoon ?? true

    scene.postProcessStages.fxaa.enabled = this._options.enableFxaa ?? false

    if (scene.msaaSupported) {
      scene.msaaSamples = +this._options.msaaSamples || 1
    }

    scene.verticalExaggeration = this._options.verticalExaggeration || 1

    scene.verticalExaggerationRelativeHeight =
      this._options.verticalExaggerationRelativeHeight ?? 0

    return this
  }

  /**
   * Configures sky box option for ViewerOption.
   * @returns This instance for chaining.
   */
  _setSkyBoxOption(): this {
    if (!this._options.skyBox) {
      return this
    }
    let skyBoxOption = this._options.skyBox
    if (skyBoxOption instanceof Cesium.SkyBox) {
      this._viewer.scene.skyBox = skyBoxOption
    } else {
      let skyBox = this._viewer.scene.skyBox
      if (!skyBox) return this
      skyBox.show = skyBoxOption.show ?? true
      if (skyBoxOption.offsetAngle) {
        Object.assign(skyBox, { offsetAngle: skyBoxOption.offsetAngle })
      }
      if (skyBoxOption?.sources) {
        skyBox.sources = skyBoxOption.sources
      }
    }
    return this
  }

  /**
   * Sets globe option.
   * @returns This instance for chaining.
   */
  _setGlobeOption(): this {
    if (!this._options.globe) {
      return this
    }

    let globe = this._viewer.scene.globe
    let globeOption = this._options.globe

    Util.merge(globe, {
      show: globeOption?.show ?? true,
      showGroundAtmosphere: globeOption?.showGroundAtmosphere ?? true,
      enableLighting: globeOption?.enableLighting ?? false,
      depthTestAgainstTerrain: globeOption?.depthTestAgainstTerrain ?? false,
      tileCacheSize: +globeOption?.tileCacheSize || 100,
      preloadSiblings: globeOption?.preloadSiblings ?? false,
      showSkirts: globeOption?.showSkirts ?? true,
      baseColor: globeOption?.baseColor || new Cesium.Color(0, 0, 0.5, 1),
    })

    Util.merge(globe.translucency, {
      enabled: globeOption?.translucency?.enabled ?? false,
      backFaceAlpha: +globeOption?.translucency?.backFaceAlpha || 1,
      backFaceAlphaByDistance:
        globeOption?.translucency?.backFaceAlphaByDistance,
      frontFaceAlpha: +globeOption?.translucency?.frontFaceAlpha || 1,
      frontFaceAlphaByDistance:
        globeOption?.translucency?.frontFaceAlphaByDistance,
    })

    if (globeOption?.filterColor) {
      let shaderSource = (
        this._viewer.scene.globe as unknown as {
          _surfaceShaderSet?: {
            baseFragmentShaderSource: { sources: string[] }
          }
        }
      )._surfaceShaderSet?.baseFragmentShaderSource
      if (!shaderSource?.sources.length) return this
      let globeFS = shaderSource.sources.pop()!
      shaderSource.sources.push(
        globeFS.replace(
          'out_FragColor =  finalColor;',
          `out_FragColor =  finalColor * vec4${globeOption.filterColor.toString()};`
        )
      )
    }

    return this
  }

  /**
   * Configures camera controller for ViewerOption.
   * @returns This instance for chaining.
   */
  _setCameraController(): this {
    if (!this._options?.cameraController) {
      return this
    }

    let sscc = this._viewer.scene.screenSpaceCameraController
    let cameraController = this._options.cameraController

    Util.merge(sscc, {
      enableInputs: cameraController?.enableInputs ?? true,
      enableRotate: cameraController?.enableRotate ?? true,
      enableTilt: cameraController?.enableTilt ?? true,
      enableTranslate: cameraController?.enableTranslate ?? true,
      enableZoom: cameraController?.enableZoom ?? true,
      enableCollisionDetection:
        cameraController?.enableCollisionDetection ?? true,
      minimumZoomDistance: +cameraController?.minimumZoomDistance || 1.0,
      maximumZoomDistance: +cameraController?.maximumZoomDistance || 40489014.0,
    })
    return this
  }

  /**
   * Sets options.
   * @param options Configuration options.
   * @returns This instance for chaining.
   */
  setOptions(options: Record<string, any>): this {
    if (Object.keys(options).length === 0) {
      return this
    }
    this._options = {
      ...this._options,
      ...options,
    }
    this._setViewerOption()
      ._setCanvasOption()
      ._setSceneOption()
      ._setSkyBoxOption()
      ._setGlobeOption()
      ._setCameraController()
    return this
  }
}

export default ViewerOption
