/**
 * @Author : Caven Chen
 */

import type Viewer from '../../viewer/Viewer'
import { Cesium } from '../../../libs'
import State from '../../state/State'
import { Util } from '../../utils'
import SnowShader from '../../material/shader/weather/SnowShader.glsl'

/** Snow manages snow state and operations. */
class Snow {
  /** Unique identifier assigned when the instance is created. */
  _id: string

  /** Viewer that owns the current session. */
  _viewer!: Viewer

  /** Underlying object used to render or control this instance. */
  _delegate: any

  /** Whether this feature is active. */
  _enable: boolean

  /** Speed used by Snow. */
  _speed: number

  /** Current lifecycle state. */
  _state: string | undefined

  /**
   * Initializes Snow.
   * @param viewer Owning viewer.
   */
  constructor(viewer: Viewer) {
    this._id = Util.uuid()
    this._viewer = viewer
    this._delegate = undefined
    this._enable = false
    this._speed = 10.0
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this snow.
   * @returns Registered type identifier.
   */
  get type(): string {
    return 'snow'
  }

  /**
   * Updates the enabled state for this snow.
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
   * Returns the enabled state for this snow.
   * @returns Enabled state.
   */
  get enable(): boolean {
    return this._enable
  }

  /**
   * Updates the animation speed for this snow.
   * @param speed Animation speed.
   */
  set speed(speed: number) {
    this._speed = speed
    this._delegate && (this._delegate.uniforms.speed = speed)
  }

  /**
   * Returns the animation speed for this snow.
   * @returns Animation speed.
   */
  get speed(): number {
    return this._speed
  }

  /**
   * Builds the shader stage and binds its scene uniforms.
   */
  _createPostProcessStage(): void {
    this._delegate = new Cesium.PostProcessStage({
      name: this._id,
      fragmentShader: SnowShader,
      uniforms: {
        speed: this._speed,
      },
    })
    this._viewer.scene.postProcessStages.add(this._delegate)
  }
}

export default Snow
