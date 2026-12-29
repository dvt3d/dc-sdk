/**
 * PolylineCustomEndpoint Material Property
 * @Author : Converted from fh2
 */

import type * as C from 'cesium'
import { Cesium } from '../../../../libs'
import MaterialProperty from '../../MaterialProperty'

/**
 * PolylineCustomEndpointMaterialProperty
 */
class PolylineCustomEndpointMaterialProperty extends MaterialProperty {
  /** Start type used by PolylineCustomEndpointMaterialProperty. */
  _startType: import('cesium').Property | undefined

  /** Unsubscribes from changes to the start type property. */
  _startTypeSubscription: (() => void) | undefined

  /** Start type used by PolylineCustomEndpointMaterialProperty. */
  startType: number | string | import('cesium').Property

  /** End type used by PolylineCustomEndpointMaterialProperty. */
  _endType: import('cesium').Property | undefined

  /** Unsubscribes from changes to the end type property. */
  _endTypeSubscription: (() => void) | undefined

  /** End type used by PolylineCustomEndpointMaterialProperty. */
  endType: number | string | import('cesium').Property

  /** Outline show used by PolylineCustomEndpointMaterialProperty. */
  _outlineShow: import('cesium').Property | undefined

  /** Unsubscribes from changes to the outline show property. */
  _outlineShowSubscription: (() => void) | undefined

  /** Outline show used by PolylineCustomEndpointMaterialProperty. */
  outlineShow: boolean | import('cesium').Property

  /** Line width used by PolylineCustomEndpointMaterialProperty. */
  _lineWidth: import('cesium').Property | undefined

  /** Unsubscribes from changes to the line width property. */
  _lineWidthSubscription: (() => void) | undefined

  /** Line width used by PolylineCustomEndpointMaterialProperty. */
  lineWidth: number | import('cesium').Property

  /** Outline color used by PolylineCustomEndpointMaterialProperty. */
  _outlineColor: import('cesium').Property | undefined

  /** Unsubscribes from changes to the outline color property. */
  _outlineColorSubscription: (() => void) | undefined

  /** Outline color used by PolylineCustomEndpointMaterialProperty. */
  outlineColor: import('cesium').Color | import('cesium').Property

  /**
   * Initializes PolylineCustomEndpointMaterialProperty.
   * @param options Configuration options.
   */
  constructor(options: Record<string, any> = {}) {
    super(options)
    this.color = options.color || Cesium.Color.WHITE

    this._startType = undefined
    this._startTypeSubscription = undefined
    this.startType = options.startType
    this._endType = undefined
    this._endTypeSubscription = undefined
    this.endType = options.endType
    this._outlineShow = undefined
    this._outlineShowSubscription = undefined
    this.outlineShow = options.outlineShow || false
    this._lineWidth = undefined
    this._lineWidthSubscription = undefined
    this.lineWidth = options.lineWidth
    this._outlineColor = undefined
    this._outlineColorSubscription = undefined
    this.outlineColor =
      options.outlineColor ||
      (this.outlineShow ? Cesium.Color.WHITE : this.color)
  }

  /**
   * Returns the material type registered with Cesium.
   * @param time Simulation time.
   * @returns The Cesium material type name.
   */
  getType(time?: import('cesium').JulianDate): string {
    return Cesium.Material.PolylineCustomEndpointType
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
    result.startType = Cesium.Property.getValueOrUndefined(
      this._startType,
      time
    )
    result.endType = Cesium.Property.getValueOrUndefined(this._endType, time)
    result.outlineShow = Cesium.Property.getValueOrUndefined(
      this._outlineShow,
      time
    )
    result.lineWidth = Cesium.Property.getValueOrUndefined(
      this._lineWidth,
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
      (other instanceof PolylineCustomEndpointMaterialProperty &&
        Cesium.Property.equals(this._color, other._color) &&
        Cesium.Property.equals(this._startType, other._startType) &&
        Cesium.Property.equals(this._endType, other._endType) &&
        Cesium.Property.equals(this._outlineShow, other._outlineShow) &&
        Cesium.Property.equals(this._lineWidth, other._lineWidth) &&
        Cesium.Property.equals(this._outlineColor, other._outlineColor))
    )
  }
}

Object.defineProperties(PolylineCustomEndpointMaterialProperty.prototype, {
  color: Cesium.createPropertyDescriptor('color'),
  startType: Cesium.createPropertyDescriptor('startType'),
  endType: Cesium.createPropertyDescriptor('endType'),
  outlineShow: Cesium.createPropertyDescriptor('outlineShow'),
  lineWidth: Cesium.createPropertyDescriptor('lineWidth'),
  outlineColor: Cesium.createPropertyDescriptor('outlineColor'),
})

export default PolylineCustomEndpointMaterialProperty
