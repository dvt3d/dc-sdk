/**
 * @Author : Caven Chen
 */

import type Viewer from '../../viewer/Viewer'
import { Cesium } from '../../../libs'
import State from '../../state/State'

/** LensFlare manages lens flare state and operations. */
class LensFlare {
  /** Viewer that owns the current session. */
  _viewer!: Viewer

  /** Underlying object used to render or control this instance. */
  _delegate: any

  /** Whether this feature is active. */
  _enable: boolean

  /** Intensity used by LensFlare. */
  _intensity: number

  /** Distortion used by LensFlare. */
  _distortion: number

  /** Dirt amount used by LensFlare. */
  _dirtAmount: number

  /** Halo width used by LensFlare. */
  _haloWidth: number

  /** Selected used by LensFlare. */
  _selected: unknown[]

  /** Current lifecycle state. */
  _state: string | undefined

  /**
   * Initializes LensFlare.
   * @param viewer Owning viewer.
   */
  constructor(viewer: Viewer) {
    this._viewer = viewer
    this._delegate = undefined
    this._enable = false
    this._intensity = 6
    this._distortion = 61
    this._dirtAmount = 0.4
    this._haloWidth = 0.4
    this._selected = []
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this lens flare.
   * @returns Registered type identifier.
   */
  get type(): string {
    return 'lens_flare'
  }

  /**
   * Updates the enabled state for this lens flare.
   * @param enable Enabled state.
   */
  set enable(enable: boolean) {
    this._enable = enable
    !this._delegate && this._createPostProcessStage()
    this._delegate.enabled = enable
    this._state = enable ? State.ENABLED : State.DISABLED
  }

  /**
   * Returns the enabled state for this lens flare.
   * @returns Enabled state.
   */
  get enable(): boolean {
    return this._enable
  }

  /**
   * Updates the intensity for this lens flare.
   * @param intensity Intensity.
   */
  set intensity(intensity: number) {
    this._intensity = intensity
    this._delegate && (this._delegate.uniforms.intensity = intensity)
  }

  /**
   * Returns the intensity for this lens flare.
   * @returns Intensity.
   */
  get intensity(): number {
    return this._intensity
  }

  /**
   * Updates the distortion for this lens flare.
   * @param distortion Distortion.
   */
  set distortion(distortion: number) {
    this._distortion = distortion
    this._delegate && (this._delegate.uniforms.distortion = distortion)
  }

  /**
   * Returns the distortion for this lens flare.
   * @returns Distortion.
   */
  get distortion(): number {
    return this._distortion
  }

  /**
   * Updates the dirt amount for this lens flare.
   * @param dirtAmount Dirt amount.
   */
  set dirtAmount(dirtAmount: number) {
    this._dirtAmount = dirtAmount
    this._delegate && (this._delegate.uniforms.dirtAmount = dirtAmount)
  }

  /**
   * Returns the dirt amount for this lens flare.
   * @returns Dirt amount.
   */
  get dirtAmount(): number {
    return this._dirtAmount
  }

  /**
   * Updates the halo width for this lens flare.
   * @param haloWidth Halo width.
   */
  set haloWidth(haloWidth: number) {
    this._haloWidth = haloWidth
    this._delegate && (this._delegate.uniforms.haloWidth = haloWidth)
  }

  /**
   * Returns the halo width for this lens flare.
   * @returns Halo width.
   */
  get haloWidth(): number {
    return this._haloWidth
  }

  /**
   * Updates the selection state for this lens flare.
   * @param selected Selection state.
   */
  set selected(selected: unknown[]) {
    this._selected = selected
    this._delegate && (this._delegate.selected = selected)
  }

  /**
   * Returns the selection state for this lens flare.
   * @returns Selection state.
   */
  get selected(): unknown[] {
    return this._selected
  }

  /**
   * Builds the shader stage and binds its scene uniforms.
   */
  _createPostProcessStage(): void {
    this._delegate = Cesium.PostProcessStageLibrary.createLensFlareStage()
    if (this._delegate) {
      this._delegate.uniforms.intensity = this._intensity
      this._delegate.uniforms.distortion = this._distortion
      this._delegate.uniforms.dirtAmount = this._dirtAmount
      this._delegate.uniforms.haloWidth = this._haloWidth
      this._viewer.scene.postProcessStages.add(this._delegate)
    }
  }
}

export default LensFlare
