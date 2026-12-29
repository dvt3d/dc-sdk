/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import type Viewer from '../../viewer/Viewer'
import type { EventKey, EventCallback } from '../../../types'
import { SceneEventType } from '../EventType'
import Event from '../Event'

/** Routes scene event callbacks to their listeners. */
class SceneEvent extends Event {
  /** Camera used to resolve view changes. */
  _camera: C.Camera

  /** Scene that emits render and camera events. */
  _scene: C.Scene

  /** Clock that drives time-dependent updates. */
  _clock: C.Clock

  /**
   * Initializes SceneEvent.
   * @param viewer Owning viewer.
   */
  constructor(viewer: Viewer) {
    super(SceneEventType)
    this._camera = viewer.camera
    this._scene = viewer.scene
    this._clock = viewer.clock
  }

  /**
   * Registers a listener for the requested event type.
   * @param type Registered type identifier.
   * @param callback Callback to invoke.
   * @param context Receiver used when invoking the callback.
   * @returns A function that removes the listener, or undefined for unsupported events.
   */
  on(type: EventKey, callback: EventCallback, context?: unknown) {
    let removeCallback: (() => void) | undefined
    switch (type) {
      case SceneEventType.CAMERA_MOVE_END:
        removeCallback = this._camera.moveEnd.addEventListener(
          callback,
          context || this
        )
        break
      case SceneEventType.CAMERA_CHANGED:
        removeCallback = this._camera.changed.addEventListener(
          callback,
          context || this
        )
        break
      case SceneEventType.PRE_UPDATE:
        removeCallback = this._scene.preUpdate.addEventListener(
          callback,
          context || this
        )
        break
      case SceneEventType.POST_UPDATE:
        removeCallback = this._scene.postUpdate.addEventListener(
          callback,
          context || this
        )
        break
      case SceneEventType.PRE_RENDER:
        removeCallback = this._scene.preRender.addEventListener(
          callback,
          context || this
        )
        break
      case SceneEventType.POST_RENDER:
        removeCallback = this._scene.postRender.addEventListener(
          callback,
          context || this
        )
        break
      case SceneEventType.MORPH_COMPLETE:
        removeCallback = this._scene.morphComplete.addEventListener(
          callback,
          context || this
        )
        break
      case SceneEventType.CLOCK_TICK:
        removeCallback = this._clock.onTick.addEventListener(
          callback,
          context || this
        )
        break
      case SceneEventType.RENDER_ERROR:
        removeCallback = this._scene.renderError.addEventListener(
          callback,
          context || this
        )
        break
      default:
        break
    }
    return removeCallback
  }

  /**
   * Unsubscribes a listener using its original callback and context.
   * @param type Registered type identifier.
   * @param callback Callback to invoke.
   * @param context Receiver used when invoking the callback.
   * @returns Whether the listener was removed.
   */
  off(type: EventKey, callback: EventCallback, context?: unknown): boolean {
    let removed = false
    switch (type) {
      case SceneEventType.CAMERA_MOVE_END:
        removed = this._camera.moveEnd.removeEventListener(
          callback,
          context || this
        )
        break
      case SceneEventType.CAMERA_CHANGED:
        removed = this._camera.changed.removeEventListener(
          callback,
          context || this
        )
        break
      case SceneEventType.PRE_UPDATE:
        removed = this._scene.preUpdate.removeEventListener(
          callback,
          context || this
        )
        break
      case SceneEventType.POST_UPDATE:
        removed = this._scene.postUpdate.removeEventListener(
          callback,
          context || this
        )
        break
      case SceneEventType.PRE_RENDER:
        removed = this._scene.preRender.removeEventListener(
          callback,
          context || this
        )
        break
      case SceneEventType.POST_RENDER:
        removed = this._scene.postRender.removeEventListener(
          callback,
          context || this
        )
        break
      case SceneEventType.MORPH_COMPLETE:
        removed = this._scene.morphComplete.removeEventListener(
          callback,
          context || this
        )
        break
      case SceneEventType.CLOCK_TICK:
        removed = this._clock.onTick.removeEventListener(
          callback,
          context || this
        )
        break
      case SceneEventType.RENDER_ERROR:
        removed = this._scene.renderError.removeEventListener(
          callback,
          context || this
        )
        break
      default:
        break
    }

    return removed
  }
}

export default SceneEvent
