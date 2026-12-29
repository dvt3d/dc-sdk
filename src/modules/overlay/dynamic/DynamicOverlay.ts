/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import type { PositionLike } from '../../../types'
import { Cesium } from '../../../libs'
import Overlay from '../Overlay'
import Parse from '../../parse/Parse'
import State from '../../state/State'
import { Transform } from '../../transform'

/** Interpolates moving entities from a bounded sequence of time-stamped positions. */
class DynamicOverlay extends Overlay<C.Entity> {
  /** Simulation time at the beginning of the interval. */
  _startTime: C.JulianDate | undefined

  /** Last time used by DynamicOverlay. */
  _lastTime: C.JulianDate | undefined

  /** Sampled position used by DynamicOverlay. */
  _sampledPosition: C.SampledPositionProperty

  /** Cache used by DynamicOverlay. */
  _cache: C.JulianDate[]

  /** Maximum number of position samples to retain. */
  _maxCacheSize: number

  /**
   * Initializes DynamicOverlay with its Cesium SampledPositionProperty instance.
   */
  constructor() {
    super()
    this._startTime = undefined
    this._lastTime = undefined
    this._sampledPosition = new Cesium.SampledPositionProperty()
    this._cache = []
    this._maxCacheSize = 10
    this._state = State.INITIALIZED
  }

  /**
   * Updates the max cache size for this dynamic overlay.
   * @param maxCacheSize Max cache size.
   */
  set maxCacheSize(maxCacheSize: number) {
    this._maxCacheSize = maxCacheSize
  }

  /**
   * Returns the max cache size for this dynamic overlay.
   * @returns Max cache size.
   */
  get maxCacheSize(): number {
    return this._maxCacheSize
  }

  /**
   * Returns the geographic position for this dynamic overlay.
   * @returns Geographic position.
   */
  get position(): import('../..').Position {
    return Transform.transformCartesianToWGS84(
      this._sampledPosition.getValue(Cesium.JulianDate.now())
    )
  }

  /**
   * Removes position for DynamicOverlay.
   */
  _removePosition(): void {
    if (this._cache.length > this._maxCacheSize) {
      let start = Cesium.JulianDate.addSeconds(
        this._cache[0],
        -0.2,
        new Cesium.JulianDate()
      )
      let stop = Cesium.JulianDate.addSeconds(
        this._cache[this._cache.length - this._maxCacheSize],
        -0.2,
        new Cesium.JulianDate()
      )
      this._sampledPosition.removeSamples(
        new Cesium.TimeInterval({
          start: start,
          stop: stop,
        })
      )
      this._cache.splice(0, this._cache.length - this._maxCacheSize)
    }
  }

  /**
   * Schedules a geographic sample relative to the current time.
   * @param position Geographic position.
   * @param interval Seconds from now until the entity reaches the position.
   * @returns This instance for chaining.
   */
  addPosition(position: PositionLike, interval: number): this {
    this._removePosition()
    let now = Cesium.JulianDate.now()
    let time = Cesium.JulianDate.addSeconds(
      now,
      interval,
      new Cesium.JulianDate()
    )
    this._sampledPosition.addSample(
      time,
      Transform.transformWGS84ToCartesian(Parse.parsePosition(position))
    )
    this._lastTime = time
    this._cache.push(this._lastTime)
    return this
  }

  /**
   * Binds dom for DynamicOverlay.
   * @param content Content to display.
   * @returns This instance for chaining.
   */
  bindDom(content: string | HTMLElement): this {
    return this
  }
}

export default DynamicOverlay
