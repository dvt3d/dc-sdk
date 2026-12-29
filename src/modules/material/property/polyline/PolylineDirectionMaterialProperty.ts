/**
 * PolylineDirection Material Property
 * @Author : Converted from fh2
 */

import type * as C from 'cesium'
import { Cesium } from '../../../../libs'
import MaterialProperty from '../../MaterialProperty'

/**
 * PolylineDirectionMaterialProperty
 */
class PolylineDirectionMaterialProperty extends MaterialProperty {
  /** Outline width used by PolylineDirectionMaterialProperty. */
  _outlineWidth: import('cesium').Property | undefined

  /** Unsubscribes from changes to the outline width property. */
  _outlineWidthSubscription: (() => void) | undefined

  /** Outline width used by PolylineDirectionMaterialProperty. */
  outlineWidth: number | import('cesium').Property

  /** Outline color used by PolylineDirectionMaterialProperty. */
  _outlineColor: import('cesium').Property | undefined

  /** Unsubscribes from changes to the outline color property. */
  _outlineColorSubscription: (() => void) | undefined

  /** Outline color used by PolylineDirectionMaterialProperty. */
  outlineColor: import('cesium').Color | import('cesium').Property

  /**
   * Initializes PolylineDirectionMaterialProperty.
   * @param options Configuration options.
   */
  constructor(options: Record<string, any> = {}) {
    super(options)
    this._outlineWidth = undefined
    this._outlineWidthSubscription = undefined
    this.outlineWidth = options.outlineWidth
    this._outlineColor = undefined
    this._outlineColorSubscription = undefined
    this.outlineColor = options.outlineColor
  }

  /**
   * Returns the material type registered with Cesium.
   * @param time Simulation time.
   * @returns The Cesium material type name.
   */
  getType(time?: import('cesium').JulianDate): string {
    return Cesium.Material.PolylineDirectionType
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
    result.outlineWidth = Cesium.Property.getValueOrUndefined(
      this._outlineWidth,
      time
    )
    result.outlineColor = Cesium.Property.getValueOrUndefined(
      this._outlineColor,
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
      (other instanceof PolylineDirectionMaterialProperty &&
        Cesium.Property.equals(this._color, other._color) &&
        Cesium.Property.equals(this._outlineWidth, other._outlineWidth) &&
        Cesium.Property.equals(this._outlineColor, other._outlineColor))
    )
  }
}

Object.defineProperties(PolylineDirectionMaterialProperty.prototype, {
  color: Cesium.createPropertyDescriptor('color'),
  outlineWidth: Cesium.createPropertyDescriptor('outlineWidth'),
  outlineColor: Cesium.createPropertyDescriptor('outlineColor'),
})

export default PolylineDirectionMaterialProperty
