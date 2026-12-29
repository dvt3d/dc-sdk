/**
 * @Author : Caven Chen
 */

import type Viewer from '../../viewer/Viewer'
import { Cesium } from '../../../libs'
import State from '../../state/State'

/** Brightness manages brightness state and operations. */
class Brightness {
  /** Viewer that owns the current session. */
  _viewer!: Viewer

  /** Underlying object used to render or control this instance. */
  _delegate: any

  /** Whether this feature is active. */
  _enable: boolean

  /** Intensity used by Brightness. */
  _intensity: number

  /** Selected used by Brightness. */
  _selected: unknown[]

  /** Current lifecycle state. */
  _state: string | undefined

  /**
   * Initializes Brightness.
   * @param viewer Owning viewer.
   */
  constructor(viewer: Viewer) {
    this._viewer = viewer
    this._delegate = undefined
    this._enable = false
    this._intensity = 1
    this._selected = []
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this brightness.
   * @returns Registered type identifier.
   */
  get type(): string {
    return 'brightness'
  }

  /**
   * Updates the enabled state for this brightness.
   * @param enable Enabled state.
   */
  set enable(enable: boolean) {
    this._enable = enable
    !this._delegate && this._createPostProcessStage()
    this._delegate.enabled = enable
    this._state = enable ? State.ENABLED : State.DISABLED
  }

  /**
   * Returns the enabled state for this brightness.
   * @returns Enabled state.
   */
  get enable(): boolean {
    return this._enable
  }

  /**
   * Updates the intensity for this brightness.
   * @param intensity Intensity.
   */
  set intensity(intensity: number) {
    this._intensity = intensity
    this._delegate && (this._delegate.uniforms.brightness = intensity)
  }

  /**
   * Returns the intensity for this brightness.
   * @returns Intensity.
   */
  get intensity(): number {
    return this._intensity
  }

  /**
   * Updates the selection state for this brightness.
   * @param selected Selection state.
   */
  set selected(selected: unknown[]) {
    this._selected = selected
    this._delegate && (this._delegate.selected = selected)
  }

  /**
   * Returns the selection state for this brightness.
   * @returns Selection state.
   */
  get selected(): unknown[] {
    return this._selected
  }

  /**
   * Builds the shader stage and binds its scene uniforms.
   */
  _createPostProcessStage(): void {
    this._delegate = Cesium.PostProcessStageLibrary.createBrightnessStage()
    if (this._delegate) {
      this._delegate.uniforms.brightness = this._intensity
      this._viewer.scene.postProcessStages.add(this._delegate)
    }
  }
}

export default Brightness
