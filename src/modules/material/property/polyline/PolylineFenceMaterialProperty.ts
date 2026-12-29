/**
 * PolylineFence Material Property
 * @Author : Converted from fh2
 */

import type * as C from 'cesium'
import { Cesium } from '../../../../libs'
import MaterialProperty from '../../MaterialProperty'

/** Evaluates uniforms for the polyline fence material. */
class PolylineFenceMaterialProperty extends MaterialProperty {
  /** Outline color used by PolylineFenceMaterialProperty. */
  _outlineColor: import('cesium').Property | undefined

  /** Unsubscribes from changes to the outline color property. */
  _outlineColorSubscription: (() => void) | undefined

  /** Outline color used by PolylineFenceMaterialProperty. */
  outlineColor: import('cesium').Color | import('cesium').Property

  /** Outline width used by PolylineFenceMaterialProperty. */
  _outlineWidth: import('cesium').Property | undefined

  /** Unsubscribes from changes to the outline width property. */
  _outlineWidthSubscription: (() => void) | undefined

  /** Outline width used by PolylineFenceMaterialProperty. */
  outlineWidth: number | import('cesium').Property

  /** Mask length used by PolylineFenceMaterialProperty. */
  _maskLength: import('cesium').Property | undefined

  /** Unsubscribes from changes to the mask length property. */
  _maskLengthSubscription: (() => void) | undefined

  /** Mask length used by PolylineFenceMaterialProperty. */
  maskLength: number | import('cesium').Property

  /**
   * Initializes PolylineFenceMaterialProperty with its Cesium Color instance.
   * @param options Configuration options.
   */
  constructor(options: Record<string, any> = {}) {
    super(options)
    this.color = options.color || Cesium.Color.WHITE
    this._outlineColor = undefined
    this._outlineColorSubscription = undefined
    this.outlineColor = options.outlineColor || new Cesium.Color(1, 1, 1, 0)
    this._outlineWidth = undefined
    this._outlineWidthSubscription = undefined
    this.outlineWidth = options.outlineWidth ?? 10
    this._maskLength = undefined
    this._maskLengthSubscription = undefined
    this.maskLength = options.maskLength ?? 20
  }

  /**
   * Returns the material type registered with Cesium.
   * @param time Simulation time.
   * @returns The Cesium material type name.
   */
  getType(time?: import('cesium').JulianDate): string {
    return Cesium.Material.PolylineFenceType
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
    result.outlineColor = Cesium.Property.getValueOrUndefined(
      this._outlineColor,
      time
    )
    result.outlineWidth = Cesium.Property.getValueOrUndefined(
      this._outlineWidth,
      time
    )
    result.maskLength = Cesium.Property.getValueOrUndefined(
      this._maskLength,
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
      (other instanceof PolylineFenceMaterialProperty &&
        Cesium.Property.equals(this._color, other._color) &&
        Cesium.Property.equals(this._outlineColor, other._outlineColor) &&
        Cesium.Property.equals(this._outlineWidth, other._outlineWidth) &&
        Cesium.Property.equals(this._maskLength, other._maskLength))
    )
  }
}

Object.defineProperties(PolylineFenceMaterialProperty.prototype, {
  color: Cesium.createPropertyDescriptor('color'),
  outlineColor: Cesium.createPropertyDescriptor('outlineColor'),
  outlineWidth: Cesium.createPropertyDescriptor('outlineWidth'),
  maskLength: Cesium.createPropertyDescriptor('maskLength'),
})

export default PolylineFenceMaterialProperty
