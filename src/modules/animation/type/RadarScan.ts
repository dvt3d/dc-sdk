/**
 * @Author : Caven Chen
 */

import type Position from '../../position/Position'
import type Viewer from '../../viewer/Viewer'
import type { PositionLike } from '../../../types'
import { Cesium } from '../../../libs'
import AnimationType from '../AnimationType'
import Animation from '../Animation'
import { Util } from '../../utils'
import { Transform } from '../../transform'
import Parse from '../../parse/Parse'
import RadarScanShader from '../../material/shader/radar/RadarScanShader.glsl'

/** RadarScan specializes Animation for radar scan. */
class RadarScan extends Animation {
  /** Parsed WGS84 coordinates and orientation. */
  _position: Position

  /** Radius used by RadarScan. */
  _radius: number

  /** Color property evaluated at render time. */
  _color: any

  /** Speed used by RadarScan. */
  _speed: number

  /** Underlying object used to render or control this instance. */
  _delegate: any

  /**
   * Initializes RadarScan.
   * @param viewer Owning viewer.
   * @param position Geographic position.
   * @param radius Radius.
   * @param options Configuration options.
   */
  constructor(
    viewer: Viewer,
    position: PositionLike,
    radius: number,
    options: Record<string, any> = {}
  ) {
    super(viewer)
    this._position = Parse.parsePosition(position)
    this._radius = radius || 100
    this._color = options.color || Cesium.Color.BLUE
    this._speed = options.speed || 3
    this._delegate = undefined
  }

  /**
   * Returns the registered type identifier for this radar scan.
   * @returns Registered type identifier.
   */
  get type(): string {
    return AnimationType.RADAR_SCAN
  }

  /**
   * Builds the DOM content shown inside the widget container.
   */
  _mountContent(): void {
    let center = Transform.transformWGS84ToCartesian(this._position)
    let up = Cesium.Ellipsoid.WGS84.geodeticSurfaceNormal(
      center,
      new Cesium.Cartesian3()
    )
    let time = new Date().getTime()
    let self = this
    this._delegate = new Cesium.PostProcessStage({
      name: Util.uuid(),
      fragmentShader: RadarScanShader,
      uniforms: {
        /**
         * Supplies the current center wc uniform to the RadarScan shader.
         */
        centerWC: function () {
          return center
        },
        /**
         * Supplies the current plane normal wc uniform to the RadarScan shader.
         */
        planeNormalWC: function () {
          return up
        },
        /**
         * Supplies the current line normal wc uniform to the RadarScan shader.
         */
        lineNormalWC: function () {
          let rotateQ = new Cesium.Quaternion()
          let rotateM = new Cesium.Matrix3()
          let east = Cesium.Cartesian3.cross(
            Cesium.Cartesian3.UNIT_Z,
            up,
            new Cesium.Cartesian3()
          )
          let now = new Date().getTime()
          let angle = Cesium.Math.PI * 2 * ((now - time) / 1e4) * self._speed
          Cesium.Quaternion.fromAxisAngle(up, angle, rotateQ)
          Cesium.Matrix3.fromQuaternion(rotateQ, rotateM)
          Cesium.Matrix3.multiplyByVector(rotateM, east, east)
          Cesium.Cartesian3.normalize(east, east)
          return east
        },
        /**
         * Supplies the current radius uniform to the RadarScan shader.
         */
        radius: function () {
          return self._radius
        },
        /**
         * Supplies the current color uniform to the RadarScan shader.
         */
        color: function () {
          return self._color
        },
      },
    })
  }

  /**
   * Starts the radar scan.
   * @returns This instance for chaining.
   */
  start(): this {
    !this._delegate && this._mountContent()
    this._delegate && this._viewer.scene.postProcessStages.add(this._delegate)
    return this
  }

  /**
   * Stops the radar scan.
   * @returns This instance for chaining.
   */
  stop(): this {
    this._delegate &&
      this._viewer.scene.postProcessStages.remove(this._delegate)
    this._delegate = undefined
    return this
  }
}

AnimationType.RADAR_SCAN = 'radar_scan'

export default RadarScan
