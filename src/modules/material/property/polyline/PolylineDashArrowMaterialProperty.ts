/**
 * PolylineDashArrow Material Property
 * @Author : Converted from fh2
 */

import type * as C from 'cesium'
import { Cesium } from '../../../../libs'
import MaterialProperty from '../../MaterialProperty'

/**
 * PolylineDashArrowMaterialProperty
 */
class PolylineDashArrowMaterialProperty extends MaterialProperty {
  /**
   * Initializes PolylineDashArrowMaterialProperty.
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
    return Cesium.Material.PolylineDashArrowType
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
      (other instanceof PolylineDashArrowMaterialProperty &&
        Cesium.Property.equals(this._color, other._color))
    )
  }
}

Object.defineProperties(PolylineDashArrowMaterialProperty.prototype, {
  color: Cesium.createPropertyDescriptor('color'),
})

export default PolylineDashArrowMaterialProperty
