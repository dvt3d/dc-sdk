/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import type { EventKey, EventCallback } from '../../types'
import { Cesium } from '../../libs'

/** Dispatches named SDK events through Cesium event listeners. */
class Event {
  /** Supported event identifiers keyed by symbolic name. */
  _types: Record<string, EventKey>

  /** Cesium dispatchers indexed by event key. */
  _cache: Record<EventKey, C.Event>

  /**
   * Initializes Event.
   * @param types Types.
   */
  constructor(types: Record<string, EventKey>) {
    this._types = types
    this._cache = {}
  }

  /**
   * Subscribes a callback to the matching Cesium event.
   * @param type Registered type identifier.
   * @param callback Callback to invoke.
   * @param context Receiver used when invoking the callback.
   * @returns A function that removes the listener, or undefined for unsupported events.
   */
  _on(type: EventKey, callback: EventCallback, context?: unknown) {
    let event = this.getEvent(type)
    let removeCallback: (() => void) | undefined
    if (event && callback) {
      removeCallback = event.addEventListener(callback, context || this)
    }
    return removeCallback
  }

  /**
   * Removes the callback from the matching Cesium event.
   * @param type Registered type identifier.
   * @param callback Callback to invoke.
   * @param context Receiver used when invoking the callback.
   * @returns Whether the listener was removed.
   */
  _off(type: EventKey, callback: EventCallback, context?: unknown): boolean {
    let event = this.getEvent(type)
    let removed = false
    if (event && event.numberOfListeners && callback) {
      removed = event.removeEventListener(callback, context || this)
    }
    return removed
  }

  /**
   * Raises the matching Cesium event when listeners are present.
   * @param type Registered type identifier.
   * @param params Event payload.
   */
  _fire(type: EventKey, params?: unknown): void {
    let event = this.getEvent(type)
    if (event && event.numberOfListeners) {
      event.raiseEvent(params)
    }
  }

  /**
   * Creates a Cesium event dispatcher for each supported event type.
   */
  _registerEvent(): void {
    Object.keys(this._types).forEach((key) => {
      let type = this._types[key]
      this._cache[type] = new Cesium.Event()
    })
  }

  /**
   * Registers a listener for the requested event type.
   * @param type Registered type identifier.
   * @param callback Callback to invoke.
   * @param context Receiver used when invoking the callback.
   * @returns A listener removal callback when registration succeeds.
   */
  on(
    type: EventKey,
    callback: EventCallback,
    context?: unknown
  ): (() => void) | undefined | null {
    return this._on(type, callback, context)
  }

  /**
   * Registers a listener that is removed before its first invocation.
   * @param type Registered type identifier.
   * @param callback Callback to invoke.
   * @param context Receiver used when invoking the callback.
   * @returns A callback that cancels the pending one-time listener.
   */
  once(type: EventKey, callback: EventCallback, context?: unknown) {
    let called = false
    const removeCallback = this.on(
      type,
      (...args: [any, ...any[]]) => {
        if (called) return
        called = true
        removeCallback?.()
        callback.call(context || this, ...args)
      },
      context
    )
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
    return this._off(type, callback, context)
  }

  /**
   * Dispatches the payload to listeners of the requested event.
   * @param type Registered type identifier.
   * @param params Event payload.
   */
  fire(type: EventKey, params?: unknown): void {
    this._fire(type, params)
  }

  /**
   * Looks up the dispatcher for a supported event type.
   * @param type Registered type identifier.
   * @returns The Cesium dispatcher for the requested event key.
   */
  getEvent(type: EventKey) {
    return this._cache[type] || undefined
  }
}

export default Event
