/**
 * @Author: Caven Chen
 */

import type Viewer from '../../viewer/Viewer'
import type * as C from 'cesium'
import { Cesium } from '../../../libs'
import State from '../../state/State'
import SkyLineRedShader from '../../material/shader/skyline/SkyLineRedShader.glsl'
import SkyLineShader from '../../material/shader/skyline/SkyLineShader.glsl'

/** SkyLine manages sky line state and operations. */
class SkyLine {
  /** Viewer that owns the current session. */
  _viewer!: Viewer

  /** Underlying object used to render or control this instance. */
  _delegate: any

  /** Whether this feature is active. */
  _enable: boolean

  /** Depth threshold used by SkyLine. */
  _depthThreshold: number

  /** Color property evaluated at render time. */
  _color: C.Color

  /** Current lifecycle state. */
  _state: string | undefined

  /**
   * Initializes SkyLine.
   * @param viewer Owning viewer.
   */
  constructor(viewer: Viewer) {
    this._viewer = viewer
    this._delegate = undefined
    this._enable = false
    this._depthThreshold = 0.00001
    this._color = Cesium.Color.RED
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this sky line.
   * @returns Registered type identifier.
   */
  get type(): string {
    return 'skyLine'
  }

  /**
   * Updates the enabled state for this sky line.
   * @param enable Enabled state.
   */
  set enable(enable: boolean) {
    this._enable = enable
    !this._delegate && this._createPostProcessStage()
    this._delegate.enabled = enable
    this._state = enable ? State.ENABLED : State.DISABLED
  }

  /**
   * Returns the enabled state for this sky line.
   * @returns Enabled state.
   */
  get enable(): boolean {
    return this._enable
  }

  /**
   * Updates the depth threshold for this sky line.
   * @param depthThreshold Depth threshold.
   */
  set depthThreshold(depthThreshold: number) {
    this._depthThreshold = depthThreshold
  }

  /**
   * Returns the depth threshold for this sky line.
   * @returns Depth threshold.
   */
  get depthThreshold(): number {
    return this._depthThreshold
  }

  /**
   * Updates the display color for this sky line.
   * @param color Display color.
   */
  set color(color: C.Color) {
    this._color = color
  }

  /**
   * Returns the display color for this sky line.
   * @returns Display color.
   */
  get color(): C.Color {
    return this._color
  }

  /**
   * Builds the shader stage and binds its scene uniforms.
   */
  _createPostProcessStage(): void {
    const edgeDetection =
      Cesium.PostProcessStageLibrary.createEdgeDetectionStage()

    const self = this
    const redStage = new Cesium.PostProcessStage({
      fragmentShader: SkyLineRedShader,
      uniforms: {
        /**
         * Supplies the current u_depth threshold uniform to the SkyLine shader.
         */
        u_depthThreshold: function () {
          return self._depthThreshold
        },
      },
    })
    const stage = new Cesium.PostProcessStage({
      fragmentShader: SkyLineShader,
      uniforms: {
        u_silhouetteTexture: edgeDetection.name,
        u_redTexture: redStage.name,
        /**
         * Supplies the current u_color uniform to the SkyLine shader.
         */
        u_color: function () {
          return self._color
        },
      },
    })

    this._delegate = new Cesium.PostProcessStageComposite({
      stages: [edgeDetection, redStage, stage],
      inputPreviousStageTexture: false,
      uniforms: edgeDetection.uniforms,
    })
    this._viewer.scene.postProcessStages.add(this._delegate)
  }
}

export default SkyLine
