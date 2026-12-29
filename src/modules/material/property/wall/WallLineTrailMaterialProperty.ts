/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import { Cesium } from '../../../../libs'
import MaterialProperty from '../../MaterialProperty'
import IMG from '../../../images/space_line.png'

/** Evaluates uniforms for the wall line trail material. */
class WallLineTrailMaterialProperty extends MaterialProperty {
  /** Image used by WallLineTrailMaterialProperty. */
  _image: import('cesium').Property | undefined

  /** Unsubscribes from changes to the image property. */
  _imageSubscription: (() => void) | undefined

  /** Repeat used by WallLineTrailMaterialProperty. */
  _repeat: import('cesium').Property | undefined

  /** Unsubscribes from changes to the repeat property. */
  _repeatSubscription: (() => void) | undefined

  /** Image used by WallLineTrailMaterialProperty. */
  image:
    string | HTMLImageElement | HTMLCanvasElement | import('cesium').Property

  /** Repeat used by WallLineTrailMaterialProperty. */
  repeat: number | import('cesium').Cartesian2 | import('cesium').Property

  /**
   * Initializes WallLineTrailMaterialProperty with its Cesium Cartesian2 instance.
   * @param options Configuration options.
   */
  constructor(options: Record<string, any> = {}) {
    super(options)
    this._image = undefined
    this._imageSubscription = undefined
    this._repeat = undefined
    this._repeatSubscription = undefined
    this.image = IMG
    this.repeat = new Cesium.Cartesian2(
      options.repeat?.x || 1,
      options.repeat?.y || 1
    )
  }

  /**
   * Returns the material type registered with Cesium.
   * @param time Simulation time.
   * @returns The Cesium material type name.
   */
  getType(time?: import('cesium').JulianDate): string {
    return Cesium.Material.WallLineTrailType
  }

  /**
   * Evaluates the material uniforms at the requested simulation time.
   * @param time Simulation time.
   * @param result Optional object to reuse for the result.
   * @returns The populated uniform values.
   */
  getValue(time: C.JulianDate, result?: Record<string, any>) {
    if (!result) {
      result = {}
    }
    result.color = Cesium.Property.getValueOrUndefined(this._color, time)
    result.image = Cesium.Property.getValueOrUndefined(this._image, time)
    result.repeat = Cesium.Property.getValueOrUndefined(this._repeat, time)
    result.speed = Cesium.Property.getValueOrUndefined(this._speed, time)
    return result
  }

  /**
   * Tests whether the supplied instance represents the same property values.
   * @param other Instance to compare.
   * @returns Whether both instances describe the same values.
   */
  equals(other: unknown): boolean {
    return (
      this === other ||
      (other instanceof WallLineTrailMaterialProperty &&
        Cesium.Property.equals(this._color, other._color) &&
        Cesium.Property.equals(this._speed, other._speed) &&
        Cesium.Property.equals(this._repeat, other._repeat))
    )
  }
}

Object.defineProperties(WallLineTrailMaterialProperty.prototype, {
  color: Cesium.createPropertyDescriptor('color'),
  image: Cesium.createPropertyDescriptor('image'),
  repeat: Cesium.createPropertyDescriptor('repeat'),
  speed: Cesium.createPropertyDescriptor('speed'),
})

export default WallLineTrailMaterialProperty
