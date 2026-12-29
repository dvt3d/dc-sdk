/**
 * @Author : Caven Chen
 */

import type Viewer from '../../viewer/Viewer'
import type * as C from 'cesium'
import { Cesium } from '../../../libs'
import State from '../../state/State'
import { Util } from '../../utils'
import IMG from '../../images/cloud.jpg'

/** Cloud manages cloud state and operations. */
class Cloud {
  /** Unique identifier assigned when the instance is created. */
  _id: string

  /** Viewer that owns the current session. */
  _viewer!: Viewer

  /** Underlying object used to render or control this instance. */
  _delegate: any

  /** Rotate amount used by Cloud. */
  _rotateAmount: number

  /** Whether this feature is active. */
  _enable: boolean

  /** Heading in degrees. */
  _heading: number

  /** Current lifecycle state. */
  _state: string | undefined

  /**
   * Initializes Cloud.
   * @param viewer Owning viewer.
   */
  constructor(viewer: Viewer) {
    this._id = Util.uuid()
    this._viewer = viewer
    this._delegate = undefined
    this._rotateAmount = 0
    this._enable = false
    this._heading = 0
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this cloud.
   * @returns Registered type identifier.
   */
  get type(): string {
    return 'cloud'
  }

  /**
   * Updates the enabled state for this cloud.
   * @param enable Enabled state.
   */
  set enable(enable: boolean) {
    if (this._viewer.scene.mode !== Cesium.SceneMode.SCENE3D) {
      return
    }
    if (!this._delegate) {
      this._createPrimitive()
    }
    this._enable = this._delegate.show = enable
    if (this._enable) {
      this._viewer.scene.postUpdate.addEventListener(this._onRotate, this)
    } else {
      this._viewer.scene.postUpdate.removeEventListener(this._onRotate, this)
    }
  }

  /**
   * Returns the enabled state for this cloud.
   * @returns Enabled state.
   */
  get enable(): boolean {
    return this._enable
  }

  /**
   * Updates the rotate amount for this cloud.
   * @param rotateAmount Rotate amount.
   */
  set rotateAmount(rotateAmount: number) {
    this._rotateAmount = rotateAmount
  }

  /**
   * Returns the rotate amount for this cloud.
   * @returns Rotate amount.
   */
  get rotateAmount(): number {
    return this._rotateAmount
  }

  /**
   * Handles rotate events for Cloud.
   * @param scene Cesium scene.
   * @param time Simulation time.
   */
  _onRotate(scene: C.Scene, time: C.JulianDate): void {
    if (this._rotateAmount === 0) {
      return
    }
    this._heading += this._rotateAmount
    if (this._heading >= 360 || this._heading <= -360) {
      this._heading = 0
    }
    this._delegate.modelMatrix = Cesium.Transforms.headingPitchRollToFixedFrame(
      new Cesium.Cartesian3(),
      new Cesium.HeadingPitchRoll(Cesium.Math.toRadians(this._heading), 0, 0)
    )
  }

  /**
   * Creates primitive for Cloud.
   */
  _createPrimitive(): void {
    this._delegate = new Cesium.Primitive({
      appearance: new Cesium.EllipsoidSurfaceAppearance({
        material: new Cesium.Material({
          fabric: {
            type: 'Image',
            uniforms: {
              color: new Cesium.Color(1.0, 1.0, 1.0, 1.0),
              image: IMG,
            },
            components: {
              alpha:
                'texture(image, fract(repeat * materialInput.st)).r * color.a',
              diffuse: 'vec3(1.0)',
            },
          },
        }),
        translucent: true,
        aboveGround: true,
      }),
    })
    this._delegate.geometryInstances = new Cesium.GeometryInstance({
      geometry: new Cesium.EllipsoidGeometry({
        vertexFormat: Cesium.VertexFormat.POSITION_AND_ST,
        radii: this._viewer.scene.globe.ellipsoid.radii,
      }),
      id: this._id,
    })
    this._delegate.show = this._enable
    this._viewer.scene.primitives.add(this._delegate)
  }
}

export default Cloud
