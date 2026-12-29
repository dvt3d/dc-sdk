/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import { Cesium } from '../../../../libs'
import MaterialProperty from '../../MaterialProperty'

/** Evaluates uniforms for the polyline flicker material. */
class PolylineFlickerMaterialProperty extends MaterialProperty {
  /**
   * Initializes PolylineFlickerMaterialProperty.
   * @param options Configuration options.
   */
  constructor(options: Record<string, any> = {}) {
    super(options)
  }

  /**
   * Returns the material type registered with Cesium.
   * @param time Simulation time.
   * @returns The Cesium material type name.
   */
  getType(time?: import('cesium').JulianDate): string {
    return Cesium.Material.PolylineFlickerType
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
      (other instanceof PolylineFlickerMaterialProperty &&
        Cesium.Property.equals(this._color, other._color) &&
        Cesium.Property.equals(this._speed, other._speed))
    )
  }
}

Object.defineProperties(PolylineFlickerMaterialProperty.prototype, {
  color: Cesium.createPropertyDescriptor('color'),
  speed: Cesium.createPropertyDescriptor('speed'),
})

export default PolylineFlickerMaterialProperty
