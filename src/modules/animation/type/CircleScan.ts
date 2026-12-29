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
import CircleScanShader from '../../material/shader/circle/CircleScanShader.glsl'

/** CircleScan specializes Animation for circle scan. */
class CircleScan extends Animation {
  /** Underlying object used to render or control this instance. */
  _delegate: any

  /** Parsed WGS84 coordinates and orientation. */
  _position: Position

  /** Radius used by CircleScan. */
  _radius: number

  /** Color property evaluated at render time. */
  _color: any

  /** Speed used by CircleScan. */
  _speed: number

  /**
   * Initializes CircleScan.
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
    this._delegate = undefined
    this._position = Parse.parsePosition(position)
    this._radius = radius || 100
    this._color = options.color || Cesium.Color.RED
    this._speed = options.speed || 2
  }

  /**
   * Returns the registered type identifier for this circle scan.
   * @returns Registered type identifier.
   */
  get type(): string {
    return AnimationType.CIRCLE_SCAN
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
    let self = this
    this._delegate = new Cesium.PostProcessStage({
      name: Util.uuid(),
      fragmentShader: CircleScanShader,
      uniforms: {
        /**
         * Supplies the current center wc uniform to the CircleScan shader.
         */
        centerWC: function () {
          return center
        },
        /**
         * Supplies the current normal wc uniform to the CircleScan shader.
         */
        normalWC: function () {
          return up
        },
        /**
         * Supplies the current radius uniform to the CircleScan shader.
         */
        radius: function () {
          return self._radius
        },
        /**
         * Supplies the current speed uniform to the CircleScan shader.
         */
        speed: function () {
          return self._speed
        },
        /**
         * Supplies the current color uniform to the CircleScan shader.
         */
        color: function () {
          return self._color
        },
      },
    })
  }

  /**
   * Starts the circle scan.
   * @returns This instance for chaining.
   */
  start(): this {
    !this._delegate && this._mountContent()
    this._delegate && this._viewer.scene.postProcessStages.add(this._delegate)
    return this
  }

  /**
   * Stops the circle scan.
   * @returns This instance for chaining.
   */
  stop(): this {
    this._delegate &&
      this._viewer.scene.postProcessStages.remove(this._delegate)
    this._delegate = undefined
    return this
  }
}

AnimationType.CIRCLE_SCAN = 'circle_scan'

export default CircleScan
