/**
 * @Author : Caven Chen
 */

import type { EventKey, EventCallback } from '../../../types'
import { ModelEventType } from '../EventType'
import Event from '../Event'

/** Routes model event callbacks to their listeners. */
class ModelEvent extends Event {
  /** Model used by ModelEvent. */
  _model: Promise<import('cesium').Model>

  /**
   * Initializes ModelEvent.
   * @param model Model.
   */
  constructor(model: Promise<import('cesium').Model>) {
    super(ModelEventType)
    this._model = model
  }

  /**
   * Registers a listener for the requested event type.
   * @param type Registered type identifier.
   * @param callback Callback to invoke.
   * @param context Receiver used when invoking the callback.
   * @returns Null.
   */
  on(type: EventKey, callback: EventCallback, context?: unknown) {
    this._model.then((model) => {
      switch (type) {
        case ModelEventType.READY:
          model.readyEvent.addEventListener(callback, context || this)
          break
        case ModelEventType.TEX_READY:
          model.texturesReadyEvent.addEventListener(callback, context || this)
          break
        default:
          break
      }
    })
    return null
  }

  /**
   * Unsubscribes a listener using its original callback and context.
   * @param type Registered type identifier.
   * @param callback Callback to invoke.
   * @param context Receiver used when invoking the callback.
   * @returns True.
   */
  off(type: EventKey, callback: EventCallback, context?: unknown): boolean {
    this._model.then((model) => {
      switch (type) {
        case ModelEventType.READY:
          model.readyEvent.removeEventListener(callback, context || this)
          break
        case ModelEventType.TEX_READY:
          model.texturesReadyEvent.removeEventListener(
            callback,
            context || this
          )
          break
        default:
          break
      }
    })
    return true
  }
}
export default ModelEvent
