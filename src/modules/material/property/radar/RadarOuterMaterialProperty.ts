/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import { Cesium } from '../../../../libs'
import MaterialProperty from '../../MaterialProperty'

/** Evaluates uniforms for the radar outer material. */
class RadarOuterMaterialProperty extends MaterialProperty {
  /** Repeat used by RadarOuterMaterialProperty. */
  _repeat: import('cesium').Property | undefined

  /** Unsubscribes from changes to the repeat property. */
  _repeatSubscription: (() => void) | undefined

  /** Thickness used by RadarOuterMaterialProperty. */
  _thickness: import('cesium').Property | undefined

  /** Unsubscribes from changes to the thickness property. */
  _thicknessSubscription: (() => void) | undefined

  /** Repeat used by RadarOuterMaterialProperty. */
  repeat: number | import('cesium').Cartesian2 | import('cesium').Property

  /** Thickness used by RadarOuterMaterialProperty. */
  thickness: number | import('cesium').Property

  /**
   * Initializes RadarOuterMaterialProperty.
   * @param options Configuration options.
   */
  constructor(options: Record<string, any> = {}) {
    super(options)
    this._repeat = undefined
    this._repeatSubscription = undefined
    this._thickness = undefined
    this._thicknessSubscription = undefined
    this.repeat = options.repeat || 30.0
    this.thickness = options.thickness || 0.3
  }

  /**
   * Returns the material type registered with Cesium.
   * @param time Simulation time.
   * @returns The Cesium material type name.
   */
  getType(time?: import('cesium').JulianDate): string {
    return Cesium.Material.RadarOuterType
  }

  /**
   * Evaluates the material uniforms at the requested simulation time.
   * @param time Simulation time.
   * @param result Optional object to reuse for the result.
   * @returns The populated uniform values.
   */
  getValue(time: C.JulianDate, result?: Record<string, any>) {
    result = result ?? {}
    result.color = Cesium.Property.getValueOrUndefined(this._color, time)
    result.speed = Cesium.Property.getValueOrUndefined(this._speed, time)
    result.repeat = Cesium.Property.getValueOrUndefined(this._repeat, time)
    result.thickness = Cesium.Property.getValueOrUndefined(
      this._thickness,
      time
    )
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
      (other instanceof RadarOuterMaterialProperty &&
        Cesium.Property.equals(this._color, other._color) &&
        Cesium.Property.equals(this._speed, other._speed) &&
        Cesium.Property.equals(this._repeat, other._repeat) &&
        Cesium.Property.equals(this._thickness, other._thickness))
    )
  }
}

Object.defineProperties(RadarOuterMaterialProperty.prototype, {
  color: Cesium.createPropertyDescriptor('color'),
  repeat: Cesium.createPropertyDescriptor('repeat'),
  thickness: Cesium.createPropertyDescriptor('thickness'),
  speed: Cesium.createPropertyDescriptor('speed'),
})

export default RadarOuterMaterialProperty
