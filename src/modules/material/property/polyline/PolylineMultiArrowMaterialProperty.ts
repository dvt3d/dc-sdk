/**
 * PolylineMultiArrow Material Property
 * @Author : Converted from fh2
 */

import type * as C from 'cesium'
import { Cesium } from '../../../../libs'
import MaterialProperty from '../../MaterialProperty'

/**
 * PolylineMultiArrowMaterialProperty
 */
class PolylineMultiArrowMaterialProperty extends MaterialProperty {
  /** Repeat factor used by PolylineMultiArrowMaterialProperty. */
  _repeatFactor: import('cesium').Property | undefined

  /** Unsubscribes from changes to the repeat factor property. */
  _repeatFactorSubscription: (() => void) | undefined

  /** Repeat factor used by PolylineMultiArrowMaterialProperty. */
  repeatFactor: number | import('cesium').Property

  /** Anti clock wise used by PolylineMultiArrowMaterialProperty. */
  _antiClockWise: import('cesium').Property | undefined

  /** Unsubscribes from changes to the anti clock wise property. */
  _antiClockWiseSubscription: (() => void) | undefined

  /** Anti clock wise used by PolylineMultiArrowMaterialProperty. */
  antiClockWise: boolean | import('cesium').Property

  /**
   * Initializes PolylineMultiArrowMaterialProperty.
   * @param options Configuration options.
   */
  constructor(options: Record<string, any> = {}) {
    super(options)
    this._repeatFactor = undefined
    this._repeatFactorSubscription = undefined
    this.repeatFactor = options.repeatFactor
    this._antiClockWise = undefined
    this._antiClockWiseSubscription = undefined
    this.antiClockWise = options.antiClockWise
  }

  /**
   * Returns the material type registered with Cesium.
   * @param time Simulation time.
   * @returns The Cesium material type name.
   */
  getType(time?: import('cesium').JulianDate): string {
    return Cesium.Material.PolylineMultiArrowType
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
    result.repeatFactor = Cesium.Property.getValueOrUndefined(
      this._repeatFactor,
      time
    )
    result.antiClockWise = Cesium.Property.getValueOrUndefined(
      this._antiClockWise,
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
      (other instanceof PolylineMultiArrowMaterialProperty &&
        Cesium.Property.equals(this._color, other._color) &&
        Cesium.Property.equals(this._repeatFactor, other._repeatFactor) &&
        Cesium.Property.equals(this._antiClockWise, other._antiClockWise))
    )
  }
}

Object.defineProperties(PolylineMultiArrowMaterialProperty.prototype, {
  color: Cesium.createPropertyDescriptor('color'),
  repeatFactor: Cesium.createPropertyDescriptor('repeatFactor'),
  antiClockWise: Cesium.createPropertyDescriptor('antiClockWise'),
})

export default PolylineMultiArrowMaterialProperty
