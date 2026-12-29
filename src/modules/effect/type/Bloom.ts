/**
 * @Author : Caven Chen
 */

import type Viewer from '../../viewer/Viewer'
import State from '../../state/State'

/** Bloom manages bloom state and operations. */
class Bloom {
  /** Viewer that owns the current session. */
  _viewer!: Viewer

  /** Whether this feature is active. */
  _enable: boolean

  /** Contrast used by Bloom. */
  _contrast: number

  /** Brightness used by Bloom. */
  _brightness: number

  /** Glow only used by Bloom. */
  _glowOnly: boolean

  /** Delta used by Bloom. */
  _delta: number

  /** Sigma used by Bloom. */
  _sigma: number

  /** Step size used by Bloom. */
  _stepSize: number

  /** Selected used by Bloom. */
  _selected: unknown[]

  /** Current lifecycle state. */
  _state: string | undefined

  /** Underlying object used to render or control this instance. */
  _delegate: any

  /**
   * Initializes Bloom.
   * @param viewer Owning viewer.
   */
  constructor(viewer: Viewer) {
    this._viewer = viewer
    this._enable = false
    this._contrast = 128
    this._brightness = -0.3
    this._glowOnly = false
    this._delta = 1
    this._sigma = 3.8
    this._stepSize = 5
    this._selected = []
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this bloom.
   * @returns Registered type identifier.
   */
  get type(): string {
    return 'bloom'
  }

  /**
   * Updates the enabled state for this bloom.
   * @param enable Enabled state.
   */
  set enable(enable: boolean) {
    this._enable = enable
    !this._delegate && this._createPostProcessStage()
    this._delegate.enabled = enable
    this._state = enable ? State.ENABLED : State.DISABLED
  }

  /**
   * Returns the enabled state for this bloom.
   * @returns Enabled state.
   */
  get enable(): boolean {
    return this._enable
  }

  /**
   * Updates the contrast for this bloom.
   * @param contrast Contrast.
   */
  set contrast(contrast: number) {
    this._contrast = contrast
    this._delegate && (this._delegate.uniforms.contrast = contrast)
  }

  /**
   * Returns the contrast for this bloom.
   * @returns Contrast.
   */
  get contrast(): number {
    return this._contrast
  }

  /**
   * Updates the brightness for this bloom.
   * @param brightness Brightness.
   */
  set brightness(brightness: number) {
    this._brightness = brightness
    this._delegate && (this._delegate.uniforms.brightness = brightness)
  }

  /**
   * Returns the brightness for this bloom.
   * @returns Brightness.
   */
  get brightness(): number {
    return this._brightness
  }

  /**
   * Updates the glow only for this bloom.
   * @param glowOnly Glow only.
   */
  set glowOnly(glowOnly: boolean) {
    this._glowOnly = glowOnly
    this._delegate && (this._delegate.uniforms.glowOnly = glowOnly)
  }

  /**
   * Returns the glow only for this bloom.
   * @returns Glow only.
   */
  get glowOnly(): boolean {
    return this._glowOnly
  }

  /**
   * Updates the delta for this bloom.
   * @param delta Delta.
   */
  set delta(delta: number) {
    this._delta = delta
    this._delegate && (this._delegate.uniforms.delta = delta)
  }

  /**
   * Returns the delta for this bloom.
   * @returns Delta.
   */
  get delta(): number {
    return this._delta
  }

  /**
   * Updates the sigma for this bloom.
   * @param sigma Sigma.
   */
  set sigma(sigma: number) {
    this._sigma = sigma
    this._delegate && (this._delegate.uniforms.sigma = sigma)
  }

  /**
   * Returns the sigma for this bloom.
   * @returns Sigma.
   */
  get sigma(): number {
    return this._sigma
  }

  /**
   * Updates the step size for this bloom.
   * @param stepSize Step size.
   */
  set stepSize(stepSize: number) {
    this._stepSize = stepSize
    this._delegate && (this._delegate.uniforms.stepSize = stepSize)
  }

  /**
   * Returns the step size for this bloom.
   * @returns Step size.
   */
  get stepSize(): number {
    return this._stepSize
  }

  /**
   * Updates the selection state for this bloom.
   * @param selected Selection state.
   */
  set selected(selected: unknown[]) {
    this._selected = selected
    this._delegate && (this._delegate.selected = selected)
  }

  /**
   * Returns the selection state for this bloom.
   * @returns Selection state.
   */
  get selected(): unknown[] {
    return this._selected
  }

  /**
   * Builds the shader stage and binds its scene uniforms.
   */
  _createPostProcessStage(): void {
    this._delegate = this._viewer.scene.postProcessStages.bloom
    this._delegate.uniforms.contrast = this._contrast
    this._delegate.uniforms.brightness = this._brightness
    this._delegate.uniforms.glowOnly = this._glowOnly
    this._delegate.uniforms.delta = this._delta
    this._delegate.uniforms.sigma = this._sigma
    this._delegate.uniforms.stepSize = this._stepSize
  }
}

export default Bloom
