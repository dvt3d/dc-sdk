/**
 * @Author : Caven Chen
 */

import type Viewer from '../../viewer/Viewer'
import { Cesium } from '../../../libs'
import State from '../../state/State'

/** BlackAndWhite manages black and white state and operations. */
class BlackAndWhite {
  /** Viewer that owns the current session. */
  _viewer!: Viewer

  /** Underlying object used to render or control this instance. */
  _delegate: any

  /** Whether this feature is active. */
  _enable: boolean

  /** Gradations used by BlackAndWhite. */
  _gradations: number

  /** Selected used by BlackAndWhite. */
  _selected: unknown[]

  /** Current lifecycle state. */
  _state: string | undefined

  /**
   * Initializes BlackAndWhite.
   * @param viewer Owning viewer.
   */
  constructor(viewer: Viewer) {
    this._viewer = viewer
    this._delegate = undefined
    this._enable = false
    this._gradations = 1
    this._selected = []
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this black and white.
   * @returns Registered type identifier.
   */
  get type(): string {
    return 'black_and_white'
  }

  /**
   * Updates the enabled state for this black and white.
   * @param enable Enabled state.
   */
  set enable(enable: boolean) {
    this._enable = enable
    !this._delegate && this._createPostProcessStage()
    this._delegate.enabled = enable
    this._state = enable ? State.ENABLED : State.DISABLED
  }

  /**
   * Returns the enabled state for this black and white.
   * @returns Enabled state.
   */
  get enable(): boolean {
    return this._enable
  }

  /**
   * Updates the gradations for this black and white.
   * @param gradations Gradations.
   */
  set gradations(gradations: number) {
    this._gradations = gradations
    this._delegate && (this._delegate.uniforms.gradations = gradations)
  }

  /**
   * Returns the gradations for this black and white.
   * @returns Gradations.
   */
  get gradations(): number {
    return this._gradations
  }

  /**
   * Updates the selection state for this black and white.
   * @param selected Selection state.
   */
  set selected(selected: unknown[]) {
    this._selected = selected
    this._delegate && (this._delegate.selected = selected)
  }

  /**
   * Returns the selection state for this black and white.
   * @returns Selection state.
   */
  get selected(): unknown[] {
    return this._selected
  }

  /**
   * Builds the shader stage and binds its scene uniforms.
   */
  _createPostProcessStage(): void {
    this._delegate = Cesium.PostProcessStageLibrary.createBlackAndWhiteStage()
    if (this._delegate) {
      this._delegate.uniforms.gradations = this._gradations
      this._viewer.scene.postProcessStages.add(this._delegate)
    }
  }
}

export default BlackAndWhite
