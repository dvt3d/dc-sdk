/**
 * @Author : Caven Chen
 */

import type Viewer from '../../viewer/Viewer'
import { Cesium } from '../../../libs'
import State from '../../state/State'

/** DepthOfField manages depth of field state and operations. */
class DepthOfField {
  /** Viewer that owns the current session. */
  _viewer!: Viewer

  /** Underlying object used to render or control this instance. */
  _delegate: any

  /** Whether this feature is active. */
  _enable: boolean

  /** Focal distance used by DepthOfField. */
  _focalDistance: number

  /** Delta used by DepthOfField. */
  _delta: number

  /** Sigma used by DepthOfField. */
  _sigma: number

  /** Step size used by DepthOfField. */
  _stepSize: number

  /** Selected used by DepthOfField. */
  _selected: unknown[]

  /** Current lifecycle state. */
  _state: string | undefined

  /**
   * Initializes DepthOfField.
   * @param viewer Owning viewer.
   */
  constructor(viewer: Viewer) {
    this._viewer = viewer
    this._delegate = undefined
    this._enable = false
    this._focalDistance = 87
    this._delta = 1
    this._sigma = 3.8
    this._stepSize = 2.5
    this._selected = []
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this depth of field.
   * @returns Registered type identifier.
   */
  get type(): string {
    return 'depth_of_field'
  }

  /**
   * Updates the enabled state for this depth of field.
   * @param enable Enabled state.
   */
  set enable(enable: boolean) {
    this._enable = enable
    if (
      Cesium.PostProcessStageLibrary.isDepthOfFieldSupported(
        this._viewer.scene
      ) &&
      !this._delegate
    ) {
      this._createPostProcessStage()
    }
    this._delegate && (this._delegate.enabled = enable)
    this._state = enable ? State.ENABLED : State.DISABLED
  }

  /**
   * Returns the enabled state for this depth of field.
   * @returns Enabled state.
   */
  get enable(): boolean {
    return this._enable
  }

  /**
   * Updates the focal distance for this depth of field.
   * @param focalDistance Focal distance.
   */
  set focalDistance(focalDistance: number) {
    this._focalDistance = focalDistance
    this._delegate && (this._delegate.uniforms.focalDistance = focalDistance)
  }

  /**
   * Returns the focal distance for this depth of field.
   * @returns Focal distance.
   */
  get focalDistance(): number {
    return this._focalDistance
  }

  /**
   * Updates the delta for this depth of field.
   * @param delta Delta.
   */
  set delta(delta: number) {
    this._delta = delta
    this._delegate && (this._delegate.uniforms.delta = delta)
  }

  /**
   * Returns the delta for this depth of field.
   * @returns Delta.
   */
  get delta(): number {
    return this._delta
  }

  /**
   * Updates the sigma for this depth of field.
   * @param sigma Sigma.
   */
  set sigma(sigma: number) {
    this._sigma = sigma
    this._delegate && (this._delegate.uniforms.sigma = sigma)
  }

  /**
   * Returns the sigma for this depth of field.
   * @returns Sigma.
   */
  get sigma(): number {
    return this._sigma
  }

  /**
   * Updates the step size for this depth of field.
   * @param stepSize Step size.
   */
  set stepSize(stepSize: number) {
    this._stepSize = stepSize
    this._delegate && (this._delegate.uniforms.stepSize = stepSize)
  }

  /**
   * Returns the step size for this depth of field.
   * @returns Step size.
   */
  get stepSize(): number {
    return this._stepSize
  }

  /**
   * Updates the selection state for this depth of field.
   * @param selected Selection state.
   */
  set selected(selected: unknown[]) {
    this._selected = selected
    this._delegate && (this._delegate.selected = selected)
  }

  /**
   * Returns the selection state for this depth of field.
   * @returns Selection state.
   */
  get selected(): unknown[] {
    return this._selected
  }

  /**
   * Builds the shader stage and binds its scene uniforms.
   */
  _createPostProcessStage(): void {
    this._delegate = Cesium.PostProcessStageLibrary.createDepthOfFieldStage()
    if (this._delegate) {
      this._delegate.uniforms.focalDistance = this._focalDistance
      this._delegate.uniforms.delta = this._delta
      this._delegate.uniforms.sigma = this._sigma
      this._delegate.uniforms.stepSize = this._stepSize
      this._viewer.scene.postProcessStages.add(this._delegate)
    }
  }
}

export default DepthOfField
