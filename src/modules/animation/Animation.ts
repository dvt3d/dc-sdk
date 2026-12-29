/**
 * @Author : Caven Chen
 */
import type Viewer from '../viewer/Viewer'

/** Animation manages animation state and operations. */
class Animation {
  /** Viewer that owns the current session. */
  _viewer!: Viewer

  /** Configuration applied to the current session. */
  _options: Record<string, any>

  /**
   * Initializes Animation.
   * @param viewer Owning viewer.
   */
  constructor(viewer: Viewer) {
    this._viewer = viewer
    this._options = {}
  }

  /**
   * Subscribes to the input and scene events required while active.
   */
  _bindEvent(): void {}

  /**
   * Detaches the listeners installed for the active session.
   */
  _unbindEvent(): void {}

  /**
   * Starts the animation.
   * @returns This instance for chaining.
   */
  start(): this {
    this._viewer.clock.shouldAnimate = true
    this._unbindEvent()
    if (this._options.duration) {
      let timer = setTimeout(
        () => {
          this._unbindEvent()
          this._options.callback &&
            this._options.callback.call(this._options.context || this)
          clearTimeout(timer)
        },
        Number(this._options.duration) * 1e3
      )
    }
    this._bindEvent()
    return this
  }

  /**
   * Stops the animation.
   * @returns This instance for chaining.
   */
  stop(): this {
    this._unbindEvent()
    return this
  }
}

export default Animation
