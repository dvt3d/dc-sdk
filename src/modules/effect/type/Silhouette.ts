/**
 * @Author : Caven Chen
 */

import type Viewer from '../../viewer/Viewer'
import type * as C from 'cesium'
import { Cesium } from '../../../libs'
import State from '../../state/State'

/** Silhouette manages silhouette state and operations. */
class Silhouette {
  /** Viewer that owns the current session. */
  _viewer!: Viewer

  /** Underlying object used to render or control this instance. */
  _delegate: any

  /** Whether this feature is active. */
  _enable: boolean

  /** Color property evaluated at render time. */
  _color: C.Color

  /** Length used by Silhouette. */
  _length: number

  /** Selected used by Silhouette. */
  _selected: unknown[]

  /** Current lifecycle state. */
  _state: string | undefined

  /**
   * Initializes Silhouette.
   * @param viewer Owning viewer.
   */
  constructor(viewer: Viewer) {
    this._viewer = viewer
    this._delegate = undefined
    this._enable = false
    this._color = Cesium.Color.GREEN
    this._length = 0.5
    this._selected = []
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this silhouette.
   * @returns Registered type identifier.
   */
  get type(): string {
    return 'silhouette'
  }

  /**
   * Updates the enabled state for this silhouette.
   * @param enable Enabled state.
   */
  set enable(enable: boolean) {
    this._enable = enable
    if (
      Cesium.PostProcessStageLibrary.isSilhouetteSupported(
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
   * Returns the enabled state for this silhouette.
   * @returns Enabled state.
   */
  get enable(): boolean {
    return this._enable
  }

  /**
   * Updates the display color for this silhouette.
   * @param color Display color.
   */
  set color(color: C.Color) {
    this._color = color
    this._delegate && (this._delegate.uniforms.color = color)
  }

  /**
   * Returns the display color for this silhouette.
   * @returns Display color.
   */
  get color(): C.Color {
    return this._color
  }

  /**
   * Updates the length for this silhouette.
   * @param length Length.
   */
  set length(length: number) {
    this._length = length
    this._delegate && (this._delegate.uniforms.length = length)
  }

  /**
   * Returns the length for this silhouette.
   * @returns Length.
   */
  get length(): number {
    return this._length
  }

  /**
   * Updates the selection state for this silhouette.
   * @param selected Selection state.
   */
  set selected(selected: unknown[]) {
    this._selected = selected
    this._delegate && (this._delegate.selected = selected)
  }

  /**
   * Returns the selection state for this silhouette.
   * @returns Selection state.
   */
  get selected(): unknown[] {
    return this._selected
  }

  /**
   * Builds the shader stage and binds its scene uniforms.
   */
  _createPostProcessStage(): void {
    this._delegate = Cesium.PostProcessStageLibrary.createSilhouetteStage()
    if (this._delegate) {
      this._delegate.uniforms.color = this._color
      this._delegate.uniforms.length = this._length
      this._viewer.scene.postProcessStages.add(this._delegate)
    }
  }
}

export default Silhouette
