/**
 * @Author : Caven Chen
 */

import type Viewer from '../../viewer/Viewer'
import { Cesium } from '../../../libs'
import State from '../../state/State'
import { Util } from '../../utils'
import RainShader from '../../material/shader/weather/RainShader.glsl'

/** Rain manages rain state and operations. */
class Rain {
  /** Unique identifier assigned when the instance is created. */
  _id: string

  /** Viewer that owns the current session. */
  _viewer!: Viewer

  /** Underlying object used to render or control this instance. */
  _delegate: any

  /** Whether this feature is active. */
  _enable: boolean

  /** Speed used by Rain. */
  _speed: number

  /** Mix num used by Rain. */
  _mixNum: number

  /** Current lifecycle state. */
  _state: string | undefined

  /**
   * Initializes Rain.
   * @param viewer Owning viewer.
   */
  constructor(viewer: Viewer) {
    this._id = Util.uuid()
    this._viewer = viewer
    this._delegate = undefined
    this._enable = false
    this._speed = 10.0
    this._mixNum = 0.5
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this rain.
   * @returns Registered type identifier.
   */
  get type(): string {
    return 'rain'
  }

  /**
   * Updates the enabled state for this rain.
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
   * Returns the enabled state for this rain.
   * @returns Enabled state.
   */
  get enable(): boolean {
    return this._enable
  }

  /**
   * Updates the animation speed for this rain.
   * @param speed Animation speed.
   */
  set speed(speed: number) {
    this._speed = speed
    this._delegate && (this._delegate.uniforms.speed = speed)
  }

  /**
   * Returns the animation speed for this rain.
   * @returns Animation speed.
   */
  get speed(): number {
    return this._speed
  }

  /**
   * Updates the mix num for this rain.
   * @param mixNum Mix num.
   */
  set mixNum(mixNum: number) {
    this._mixNum = mixNum
    this._delegate && (this._delegate.uniforms.mixNum = mixNum)
  }

  /**
   * Returns the mix num for this rain.
   * @returns Mix num.
   */
  get mixNum(): number {
    return this._mixNum
  }

  /**
   * Builds the shader stage and binds its scene uniforms.
   */
  _createPostProcessStage(): void {
    this._delegate = new Cesium.PostProcessStage({
      name: this._id,
      fragmentShader: RainShader,
      uniforms: {
        speed: this._speed,
        mixNum: this._mixNum,
      },
    })
    this._viewer.scene.postProcessStages.add(this._delegate)
  }
}

export default Rain
