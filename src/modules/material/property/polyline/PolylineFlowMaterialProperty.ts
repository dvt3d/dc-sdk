/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import { Cesium } from '../../../../libs'
import MaterialProperty from '../../MaterialProperty'

/** Evaluates uniforms for the polyline flow material. */
class PolylineFlowMaterialProperty extends MaterialProperty {
  /** Percent used by PolylineFlowMaterialProperty. */
  _percent: import('cesium').Property | undefined

  /** Unsubscribes from changes to the percent property. */
  _percentSubscription: (() => void) | undefined

  /** Gradient used by PolylineFlowMaterialProperty. */
  _gradient: import('cesium').Property | undefined

  /** Unsubscribes from changes to the gradient property. */
  _gradientSubscription: (() => void) | undefined

  /** Percent used by PolylineFlowMaterialProperty. */
  percent: number | import('cesium').Property

  /** Gradient used by PolylineFlowMaterialProperty. */
  gradient: number | import('cesium').Property

  /**
   * Initializes PolylineFlowMaterialProperty.
   * @param options Configuration options.
   */
  constructor(options: Record<string, any> = {}) {
    super(options)
    this._percent = undefined
    this._percentSubscription = undefined
    this._gradient = undefined
    this._gradientSubscription = undefined
    this.percent = options.percent || 0.03
    this.gradient = options.gradient || 0.1
  }

  /**
   * Returns the material type registered with Cesium.
   * @param time Simulation time.
   * @returns The Cesium material type name.
   */
  getType(time?: import('cesium').JulianDate): string {
    return Cesium.Material.PolylineFlowType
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
    result.percent = Cesium.Property.getValueOrUndefined(this._percent, time)
    result.gradient = Cesium.Property.getValueOrUndefined(this._gradient, time)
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
      (other instanceof PolylineFlowMaterialProperty &&
        Cesium.Property.equals(this._color, other._color) &&
        Cesium.Property.equals(this._speed, other._speed) &&
        Cesium.Property.equals(this._percent, other._percent) &&
        Cesium.Property.equals(this._gradient, other._gradient))
    )
  }
}

Object.defineProperties(PolylineFlowMaterialProperty.prototype, {
  color: Cesium.createPropertyDescriptor('color'),
  speed: Cesium.createPropertyDescriptor('speed'),
  percent: Cesium.createPropertyDescriptor('percent'),
  gradient: Cesium.createPropertyDescriptor('gradient'),
})

export default PolylineFlowMaterialProperty
