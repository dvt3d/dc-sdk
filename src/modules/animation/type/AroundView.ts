/**
 * @Author : Caven Chen
 */

import type Viewer from '../../viewer/Viewer'
import type * as C from 'cesium'
import { Cesium } from '../../../libs'
import AnimationType from '../AnimationType'
import Animation from '../Animation'

/** AroundView specializes Animation for around view. */
class AroundView extends Animation {
  /** Heading in degrees. */
  _heading: number

  /** Around amount used by AroundView. */
  _aroundAmount: number

  /**
   * Initializes AroundView.
   * @param viewer Owning viewer.
   * @param options Configuration options.
   */
  constructor(viewer: Viewer, options: Record<string, any> = {}) {
    super(viewer)
    this._options = options
    this._heading = viewer.camera.heading
    this._aroundAmount = 0.2
  }

  /**
   * Returns the registered type identifier for this around view.
   * @returns Registered type identifier.
   */
  get type(): string {
    return AnimationType.AROUND_VIEW
  }

  /**
   * Updates the around amount for this around view.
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
   * Handles around events for AroundView.
   * @param scene Cesium scene.
   * @param time Simulation time.
   */
  _onAround(scene: C.Scene, time: C.JulianDate): void {
    this._heading += Cesium.Math.toRadians(this._aroundAmount)
    if (this._heading >= Math.PI * 2 || this._heading <= -Math.PI * 2) {
      this._heading = 0
    }
    this._viewer.camera.setView({
      orientation: {
        heading: this._heading,
        pitch: this._options.pitch
          ? Cesium.Math.toRadians(this._options.pitch)
          : this._viewer.camera.pitch,
        roll: this._options.roll
          ? Cesium.Math.toRadians(this._options.roll)
          : this._viewer.camera.roll,
      },
    })
  }
}

AnimationType.AROUND_VIEW = 'around_view'

export default AroundView
