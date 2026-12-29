/**
 * @Author : Caven Chen
 */

import type Position from '../../position/Position'
import type Viewer from '../../viewer/Viewer'
import type * as C from 'cesium'
import type { PositionLike } from '../../../types'
import { Cesium } from '../../../libs'
import AnimationType from '../AnimationType'
import Animation from '../Animation'
import { Transform } from '../../transform'
import Parse from '../../parse/Parse'

/** AroundPoint specializes Animation for around point. */
class AroundPoint extends Animation {
  /** Parsed WGS84 coordinates and orientation. */
  _position: Position

  /** Heading in degrees. */
  _heading: number

  /** Around amount used by AroundPoint. */
  _aroundAmount: number

  /**
   * Initializes AroundPoint.
   * @param viewer Owning viewer.
   * @param position Geographic position.
   * @param options Configuration options.
   */
  constructor(
    viewer: Viewer,
    position: PositionLike,
    options: Record<string, any> = {}
  ) {
    super(viewer)
    this._position = Parse.parsePosition(position)
    this._options = options
    this._heading = viewer.camera.heading
    this._aroundAmount = 0.2
  }

  /**
   * Returns the registered type identifier for this around point.
   * @returns Registered type identifier.
   */
  get type(): string {
    return AnimationType.AROUND_POINT
  }

  /**
   * Updates the geographic position for this around point.
   * @param position Geographic position.
   */
  set position(position: PositionLike) {
    this._position = Parse.parsePosition(position)
  }

  /**
   * Updates the around amount for this around point.
   * @param aroundAmount Around amount.
   */
  set aroundAmount(aroundAmount: number) {
    this._aroundAmount = aroundAmount
  }

  /**
   * Subscribes to the input and scene events required while active.
   */
  _bindEvent(): void {
    this._viewer.clock.onTick.addEventListener(this._onAround, this)
  }

  /**
   * Detaches the listeners installed for the active session.
   */
  _unbindEvent(): void {
    this._viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY)
    this._viewer.clock.onTick.removeEventListener(this._onAround, this)
  }

  /**
   * Handles around events for AroundPoint.
   * @param scene Cesium scene.
   * @param time Simulation time.
   */
  _onAround(scene: C.Scene, time: C.JulianDate): void {
    this._heading += Cesium.Math.toRadians(this._aroundAmount)
    if (this._heading >= Math.PI * 2 || this._heading <= -Math.PI * 2) {
      this._heading = 0
    }
    this._viewer.camera.lookAt(
      Transform.transformWGS84ToCartesian(this._position),
      new Cesium.HeadingPitchRange(
        this._heading,
        Cesium.Math.toRadians(this._options.pitch || 0),
        this._options.range || 1000
      )
    )
  }
}

AnimationType.AROUND_POINT = 'around_point'

export default AroundPoint
