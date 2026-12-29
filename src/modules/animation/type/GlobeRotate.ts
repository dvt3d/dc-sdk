/**
 * @Author : Caven Chen
 */

import type Viewer from '../../viewer/Viewer'
import type * as C from 'cesium'
import { Cesium } from '../../../libs'
import AnimationType from '../AnimationType'
import Animation from '../Animation'

/** GlobeRotate specializes Animation for globe rotate. */
class GlobeRotate extends Animation {
  /**
   * Initializes GlobeRotate.
   * @param viewer Owning viewer.
   * @param options Configuration options.
   */
  constructor(viewer: Viewer, options: Record<string, any> = {}) {
    super(viewer)
    this._options = options
  }

  /**
   * Returns the registered type identifier for this globe rotate.
   * @returns Registered type identifier.
   */
  get type(): string {
    return AnimationType.GLOBE_ROTATE
  }

  /**
   * Provides icrf for GlobeRotate.
   * @param scene Cesium scene.
   * @param time Simulation time.
   * @returns True.
   */
  _icrf(scene: C.Scene, time: C.JulianDate) {
    if (scene.mode !== Cesium.SceneMode.SCENE3D) {
      return true
    }
    let icrfToFixed = Cesium.Transforms.computeIcrfToFixedMatrix(time)
    if (icrfToFixed) {
      let camera = this._viewer.camera
      let offset = Cesium.Cartesian3.clone(camera.position)
      let transform = Cesium.Matrix4.fromRotationTranslation(icrfToFixed)
      camera.lookAtTransform(transform, offset)
    }
  }

  /**
   * Subscribes to the input and scene events required while active.
   */
  _bindEvent(): void {
    this._viewer.clock.multiplier = this._options.speed || 12 * 1000
    this._viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY)
    this._viewer.scene.postUpdate.addEventListener(this._icrf, this)
  }

  /**
   * Detaches the listeners installed for the active session.
   */
  _unbindEvent(): void {
    this._viewer.clock.multiplier = 1
    this._viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY)
    this._viewer.scene.postUpdate.removeEventListener(this._icrf, this)
  }
}

AnimationType.GLOBE_ROTATE = 'globe_rotate'

export default GlobeRotate
