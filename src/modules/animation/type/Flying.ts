/**
 * @Author : Caven Chen
 */

import type Position from '../../position/Position'
import type Viewer from '../../viewer/Viewer'
import type { PositionsLike } from '../../../types'
import { Cesium } from '../../../libs'
import AnimationType from '../AnimationType'
import Animation from '../Animation'
import { Transform } from '../../transform'
import Parse from '../../parse/Parse'

/** Flying specializes Animation for flying. */
class Flying extends Animation {
  /** Geographic positions normalized to WGS84. */
  _positions: Position[]

  /** Durations used by Flying. */
  _durations: number[]

  /** Current index used by Flying. */
  _currentIndex: number

  /** Timer used by Flying. */
  _timer: any

  /**
   * Initializes Flying.
   * @param viewer Owning viewer.
   * @param options Configuration options.
   */
  constructor(viewer: Viewer, options: Record<string, any> = {}) {
    super(viewer)
    this._options = options
    this._positions = []
    this._durations = [3]
    this._currentIndex = 0
    this._timer = undefined
  }

  /**
   * Returns the registered type identifier for this flying.
   * @returns Registered type identifier.
   */
  get type(): string {
    return AnimationType.FLYING
  }

  /**
   * Updates the ordered vertex positions for this flying.
   * @param positions Ordered vertex positions.
   */
  set positions(positions: PositionsLike) {
    this._positions = Parse.parsePositions(positions)
  }

  /**
   * Returns the ordered vertex positions for this flying.
   * @returns Ordered vertex positions.
   */
  get positions(): Position[] {
    return this._positions
  }

  /**
   * Updates the durations for this flying.
   * @param durations Durations.
   */
  set durations(durations: number[]) {
    this._durations = durations
  }

  /**
   * Returns the durations for this flying.
   * @returns Durations.
   */
  get durations(): number[] {
    return this._durations
  }

  /**
   * Provides camera fly for Flying.
   */
  _cameraFly(): void {
    let self = this
    let camera = this._viewer.camera
    let position = this._positions[this._currentIndex]
    /**
     * Provides callback for Flying.
     */
    let callback = () => {
      let nextPosition = self._positions[self._currentIndex + 1]
      if (nextPosition) {
        self._currentIndex++
        if (self._currentIndex <= self._positions.length - 1) {
          self._timer = setTimeout(
            () => {
              self._cameraFly()
            },
            (self._options.dwellTime || 1) * 1e3
          )
        }
      } else if (!nextPosition && self._options.loop) {
        self._currentIndex = 0
        self._timer = setTimeout(
          () => {
            self._cameraFly()
          },
          (self._options.dwellTime || 1) * 1e3
        )
      }
      self._options.callback && self._options.callback(self._currentIndex)
    }
    if (position) {
      camera.flyTo({
        destination: Transform.transformWGS84ToCartesian(position),
        orientation: {
          heading: Cesium.Math.toRadians(position.heading),
          pitch: Cesium.Math.toRadians(position.pitch),
          roll: Cesium.Math.toRadians(position.roll),
        },
        complete: callback,
        duration:
          this._durations.length === 1
            ? this._durations[0]
            : this._durations[this._currentIndex],
      })
    }
  }

  /**
   * Starts the flying.
   * @returns This instance for chaining.
   */
  start(): this {
    if (this._positions && this._positions.length) {
      this._currentIndex = 0
      this._cameraFly()
    }
    return this
  }

  /**
   * Pauses the flying.
   * @returns This instance for chaining.
   */
  pause(): this {
    this._viewer.camera.cancelFlight()
    this._timer && clearTimeout(this._timer)
    return this
  }

  /**
   * Restores the flying.
   * @returns This instance for chaining.
   */
  restore(): this {
    if (this._positions && this._positions.length) {
      this._cameraFly()
    }
    return this
  }
}

AnimationType.FLYING = 'flying'

export default Flying
