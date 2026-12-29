/**
 * @Author : Caven Chen
 */

import type Position from '../position/Position'
import type * as C from 'cesium'
import type Viewer from '../viewer/Viewer'
import type { PositionsLike } from '../../types'
import { Cesium } from '../../libs'
import State from '../state/State'
import Parse from '../parse/Parse'
import { PathEventType, PathEvent } from '../event'
import { Util } from '../utils'
import { Transform } from '../transform'
import { heading, distance } from '../math'

/** RoamingPath manages roaming path state and operations. */
class RoamingPath {
  /** Unique identifier assigned when the instance is created. */
  _id: string

  /** Application-defined identifier used for lookups. */
  _bid: string | undefined

  /** Geographic positions normalized to WGS84. */
  _positions: Position[]

  /** Length of the playback interval in seconds. */
  _duration: number

  /** Path mode used by RoamingPath. */
  _pathMode: string

  /** Time line used by RoamingPath. */
  _timeLine: C.JulianDate[]

  /** Sampled position used by RoamingPath. */
  _sampledPosition: any

  /** Actived used by RoamingPath. */
  _actived: boolean

  /** Simulation time at the end of the interval. */
  _endTime: C.JulianDate | undefined

  /** Path event used by RoamingPath. */
  _pathEvent: PathEvent

  /** Current lifecycle state. */
  _state: string | undefined

  /**
   * Initializes RoamingPath.
   * @param positions Ordered vertex positions.
   * @param duration Duration.
   * @param pathMode Path mode.
   */
  constructor(positions: PositionsLike, duration: number, pathMode?: string) {
    this._id = Util.uuid()
    this._bid = undefined
    this._positions = Parse.parsePositions(positions)
    this._duration = duration || 20
    this._pathMode = pathMode || 'speed'
    this._timeLine = []
    this._sampledPosition = undefined
    this._actived = false
    this._endTime = Cesium.JulianDate.now()
    this._pathEvent = new PathEvent()
    this._pathEvent.on(PathEventType.ADD, this._onAdd, this)
    this._pathEvent.on(PathEventType.REMOVE, this._onRemove, this)
    this._pathEvent.on(PathEventType.POST_RENDER, this._onPostRender, this)
    this._pathEvent.on(PathEventType.RESET_TIME_LINE, this._resetTimeLine, this)
    this._state = State.INITIALIZED
  }

  /**
   * Returns the path id for this roaming path.
   * @returns Path id.
   */
  get pathId(): string {
    return this._id
  }

  /**
   * Updates the application identifier for this roaming path.
   * @param id Application identifier.
   */
  set id(id: string) {
    this._bid = id
  }

  /**
   * Returns the application identifier for this roaming path.
   * @returns Application identifier.
   */
  get id(): string | undefined {
    return this._bid
  }

  /**
   * Updates the ordered vertex positions for this roaming path.
   * @param postions Postions.
   */
  set positions(postions: PositionsLike) {
    this._positions = Parse.parsePositions(postions)
  }

  /**
   * Returns the ordered vertex positions for this roaming path.
   * @returns Ordered vertex positions.
   */
  get positions(): Position[] {
    return this._positions
  }

  /**
   * Updates the duration for this roaming path.
   * @param duration Duration.
   */
  set duration(duration: number) {
    this._duration = duration
  }

  /**
   * Returns the duration for this roaming path.
   * @returns Duration.
   */
  get duration(): number {
    return this._duration
  }

  /**
   * Updates the path mode for this roaming path.
   * @param pathMode Path mode.
   */
  set pathMode(pathMode: string) {
    this._pathMode = pathMode
  }

  /**
   * Returns the path mode for this roaming path.
   * @returns Path mode.
   */
  get pathMode(): string {
    return this._pathMode
  }

  /**
   * Returns the path event for this roaming path.
   * @returns Path event.
   */
  get pathEvent(): PathEvent {
    return this._pathEvent
  }

  /**
   * Updates the actived for this roaming path.
   * @param actived Actived.
   */
  set actived(actived: boolean) {
    this._actived = actived
  }

  /**
   * Returns the actived for this roaming path.
   * @returns Actived.
   */
  get actived(): boolean {
    return this._actived
  }

  /**
   * Returns the current lifecycle state for this roaming path.
   * @returns Current lifecycle state.
   */
  get state(): string | undefined {
    return this._state
  }

  /**
   * Attaches the underlying objects to their parent and updates the lifecycle state.
   */
  _onAdd(): void {
    this._state = State.ADDED
  }

  /**
   * Detaches the underlying objects and updates the lifecycle state.
   */
  _onRemove(): void {
    this._state = State.REMOVED
  }

  /**
   * Synchronizes the display with the scene after a frame is rendered.
   * @returns False when the operation stops before completion.
   * @param event Viewer and tracking options for the rendered frame.
   */
  _onPostRender({
    viewer,
    viewOption,
  }: {
    viewer: Viewer
    viewOption: Record<string, any>
  }) {
    if (!this.actived) {
      return false
    }
    let now = Cesium.JulianDate.now()
    if (
      Cesium.JulianDate.lessThan(now, this._endTime!) &&
      this._sampledPosition
    ) {
      let p = this._sampledPosition.getValue(now)
      let next_p = this._sampledPosition.getValue(
        Cesium.JulianDate.addSeconds(now, 0.001, new Cesium.JulianDate())
      )
      if (p && next_p) {
        viewer.camera.lookAt(
          p,
          new Cesium.HeadingPitchRange(
            heading(p, next_p),
            Cesium.Math.toRadians(viewOption?.pitch || -20),
            viewOption?.range || 2000
          )
        )
      }
    } else {
      viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY)
      this._actived = false
    }
  }

  /**
   * Resets time line for RoamingPath.
   * @returns False when processing stops early, otherwise undefined.
   */
  _resetTimeLine() {
    if (!this._positions || !this._positions.length) {
      return false
    }
    let now = Cesium.JulianDate.now()
    let interval = 0
    let timeLine = []
    if (this._pathMode === 'speed') {
      let v = Number(distance(this._positions)) / this._duration
      timeLine = this._positions.map((item: any, index: number, arr: any) => {
        if (index !== 0) {
          interval += Number(distance([arr[index - 1], item])) / v
        }
        return Cesium.JulianDate.addSeconds(
          now,
          interval,
          new Cesium.JulianDate()
        )
      })
    } else {
      let len = this._positions.length
      let interval = (this._duration - (this._duration % len)) / len
      timeLine = this._positions.map((item: any, index: number) => {
        return Cesium.JulianDate.addSeconds(
          now,
          index * interval,
          new Cesium.JulianDate()
        )
      })
    }
    this._sampledPosition = new Cesium.SampledPositionProperty()
    this._sampledPosition.addSamples(
      timeLine,
      Transform.transformWGS84ArrayToCartesianArray(this._positions)
    )
    this._sampledPosition.forwardExtrapolationType =
      Cesium.ExtrapolationType.HOLD
    this._sampledPosition.setInterpolationOptions({
      interpolationDegree: 2,
      interpolationAlgorithm: Cesium.HermitePolynomialApproximation,
    })
    this._endTime = timeLine[timeLine.length - 1]
    this._actived = true
  }
}

export default RoamingPath
