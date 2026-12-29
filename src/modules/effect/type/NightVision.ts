/**
 * @Author : Caven Chen
 */

import type Viewer from '../../viewer/Viewer'
import { Cesium } from '../../../libs'
import State from '../../state/State'

/** NightVision manages night vision state and operations. */
class NightVision {
  /** Viewer that owns the current session. */
  _viewer!: Viewer

  /** Whether this feature is active. */
  _enable: boolean

  /** Selected used by NightVision. */
  _selected: unknown[]

  /** Current lifecycle state. */
  _state: string | undefined

  /** Underlying object used to render or control this instance. */
  _delegate: any

  /**
   * Initializes NightVision.
   * @param viewer Owning viewer.
   */
  constructor(viewer: Viewer) {
    this._viewer = viewer
    this._enable = false
    this._selected = []
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this night vision.
   * @returns Registered type identifier.
   */
  get type(): string {
    return 'night'
  }

  /**
   * Updates the enabled state for this night vision.
   * @param enable Enabled state.
   */
  set enable(enable: boolean) {
    this._enable = enable
    !this._delegate && this._createPostProcessStage()
    this._delegate.enabled = enable
    this._state = enable ? State.ENABLED : State.DISABLED
  }

  /**
   * Returns the enabled state for this night vision.
   * @returns Enabled state.
   */
  get enable(): boolean {
    return this._enable
  }

  /**
   * Updates the selection state for this night vision.
   * @param selected Selection state.
   */
  set selected(selected: unknown[]) {
    this._selected = selected
    this._delegate && (this._delegate.selected = selected)
  }

  /**
   * Returns the selection state for this night vision.
   * @returns Selection state.
   */
  get selected(): unknown[] {
    return this._selected
  }

  /**
   * Builds the shader stage and binds its scene uniforms.
   */
  _createPostProcessStage(): void {
    this._delegate = Cesium.PostProcessStageLibrary.createNightVisionStage()
    if (this._delegate) {
      this._viewer.scene.postProcessStages.add(this._delegate)
    }
  }
}

export default NightVision
