/**
 * @Author : Caven Chen
 */

import type Viewer from '../../viewer/Viewer'
import type * as C from 'cesium'
import { Cesium } from '../../../libs'
import State from '../../state/State'
import { Util } from '../../utils'
import FogShader from '../../material/shader/weather/FogShader.glsl'

/** Fog manages fog state and operations. */
class Fog {
  /** Unique identifier assigned when the instance is created. */
  _id: string

  /** Viewer that owns the current session. */
  _viewer!: Viewer

  /** Underlying object used to render or control this instance. */
  _delegate: any

  /** Whether this feature is active. */
  _enable: boolean

  /** Fog by distance used by Fog. */
  _fogByDistance: {
    near: number
    nearValue: number
    far: number
    farValue: number
  }

  /** Color property evaluated at render time. */
  _color: C.Color

  /** Current lifecycle state. */
  _state: string | undefined

  /**
   * Initializes Fog with its Cesium Color instance.
   * @param viewer Owning viewer.
   */
  constructor(viewer: Viewer) {
    this._id = Util.uuid()
    this._viewer = viewer
    this._delegate = undefined
    this._enable = false
    this._fogByDistance = { near: 10, nearValue: 0, far: 2000, farValue: 1.0 }
    this._color = new Cesium.Color(0, 0, 0, 1)
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this fog.
   * @returns Registered type identifier.
   */
  get type(): string {
    return 'fog'
  }

  /**
   * Updates the enabled state for this fog.
   * @param enable Enabled state.
   */
  set enable(enable: boolean) {
    this._enable = enable
    if (enable && this._viewer && !this._delegate) {
      this._createPostProcessStage()
    }
    this._delegate && (this._delegate.enabled = enable)
  }

  /**
   * Returns the enabled state for this fog.
   * @returns Enabled state.
   */
  get enable(): boolean {
    return this._enable
  }

  /**
   * Updates the fog by distance for this fog.
   * @param fogByDistance Fog by distance.
   */
  set fogByDistance(fogByDistance: {
    near: number
    nearValue: number
    far: number
    farValue: number
  }) {
    this._fogByDistance = fogByDistance
    this._delegate &&
      (this._delegate.uniforms.fogByDistance = new Cesium.Cartesian4(
        this._fogByDistance?.near || 10,
        this._fogByDistance?.nearValue || 0.0,
        this._fogByDistance?.far || 2000,
        this._fogByDistance?.farValue || 1.0
      ))
  }

  /**
   * Returns the fog by distance for this fog.
   * @returns Fog by distance.
   */
  get fogByDistance(): {
    near: number
    nearValue: number
    far: number
    farValue: number
  } {
    return this._fogByDistance
  }

  /**
   * Updates the display color for this fog.
   * @param color Display color.
   */
  set color(color: C.Color) {
    this._color = color
    this._delegate && (this._delegate.uniforms.fogColor = color)
  }

  /**
   * Returns the display color for this fog.
   * @returns Display color.
   */
  get color(): C.Color {
    return this._color
  }

  /**
   * Builds the shader stage and binds its scene uniforms.
   */
  _createPostProcessStage(): void {
    this._delegate = new Cesium.PostProcessStage({
      name: this._id,
      fragmentShader: FogShader,
      uniforms: {
        fogByDistance: new Cesium.Cartesian4(
          this._fogByDistance?.near || 10,
          this._fogByDistance?.nearValue || 0.0,
          this._fogByDistance?.far || 200,
          this._fogByDistance?.farValue || 1.0
        ),
        fogColor: this._color,
      },
    })
    this._viewer.scene.postProcessStages.add(this._delegate)
  }
}

export default Fog
