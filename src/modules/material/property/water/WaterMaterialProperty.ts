/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import { Cesium } from '../../../../libs'

/** WaterMaterialProperty manages water material property state and operations. */
class WaterMaterialProperty {
  /** Raised when a material property changes. */
  _definitionChanged: C.Event

  /** Base water color used by WaterMaterialProperty. */
  _baseWaterColor: import('cesium').Property | undefined

  /** Unsubscribes from changes to the base water color property. */
  _baseWaterColorSubscription: (() => void) | undefined

  /** Base water color used by WaterMaterialProperty. */
  baseWaterColor: import('cesium').Color | import('cesium').Property

  /** Blend color used by WaterMaterialProperty. */
  _blendColor: import('cesium').Property | undefined

  /** Unsubscribes from changes to the blend color property. */
  _blendColorSubscription: (() => void) | undefined

  /** Blend color used by WaterMaterialProperty. */
  blendColor: import('cesium').Color | import('cesium').Property

  /** Specular map used by WaterMaterialProperty. */
  _specularMap: import('cesium').Property | undefined

  /** Unsubscribes from changes to the specular map property. */
  _specularMapSubscription: (() => void) | undefined

  /** Specular map used by WaterMaterialProperty. */
  specularMap: string | import('cesium').Property

  /** Normal map used by WaterMaterialProperty. */
  _normalMap: import('cesium').Property | undefined

  /** Unsubscribes from changes to the normal map property. */
  _normalMapSubscription: (() => void) | undefined

  /** Normal map used by WaterMaterialProperty. */
  normalMap: string | import('cesium').Property

  /** Frequency used by WaterMaterialProperty. */
  frequency: number | import('cesium').Property

  /** Animation speed used by WaterMaterialProperty. */
  animationSpeed: number | import('cesium').Property

  /** Amplitude used by WaterMaterialProperty. */
  amplitude: number | import('cesium').Property

  /** Specular intensity used by WaterMaterialProperty. */
  specularIntensity: number | import('cesium').Property

  /**
   * Initializes WaterMaterialProperty with its Cesium Event instance.
   * @param options Configuration options.
   */
  constructor(options: Record<string, any>) {
    options = options || {}
    this._definitionChanged = new Cesium.Event()
    this._baseWaterColor = undefined
    this._baseWaterColorSubscription = undefined
    this.baseWaterColor =
      options.baseWaterColor || new Cesium.Color(0.2, 0.3, 0.6, 1.0)
    this._blendColor = undefined
    this._blendColorSubscription = undefined
    this.blendColor =
      options.blendColor || new Cesium.Color(0.0, 1.0, 0.699, 1.0)
    this._specularMap = undefined
    this._specularMapSubscription = undefined
    this.specularMap = options.specularMap || Cesium.Material.DefaultImageId
    this._normalMap = undefined
    this._normalMapSubscription = undefined
    this.normalMap = options.normalMap || Cesium.Material.DefaultImageId
    this.frequency = options.frequency ?? 1000
    this.animationSpeed = options.animationSpeed ?? 0.01
    this.amplitude = options.amplitude ?? 10.0
    this.specularIntensity = options.specularIntensity ?? 0.5
  }

  /**
   * Returns the time independence of the material for this water material property.
   * @returns Time independence of the material.
   */
  get isConstant(): boolean {
    return false
  }

  /**
   * Returns the event raised when a material property changes for this water material property.
   * @returns Event raised when a material property changes.
   */
  get definitionChanged(): C.Event {
    return this._definitionChanged
  }

  /**
   * Returns the material type registered with Cesium.
   * @param time Simulation time.
   * @returns The Cesium material type name.
   */
  getType(time?: import('cesium').JulianDate): string {
    return Cesium.Material.WaterType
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
    result.baseWaterColor = Cesium.Property.getValueOrUndefined(
      this._baseWaterColor,
      time
    )
    result.blendColor = Cesium.Property.getValueOrUndefined(
      this._blendColor,
      time
    )
    result.specularMap = Cesium.Property.getValueOrUndefined(
      this._specularMap,
      time
    )
    result.normalMap = Cesium.Property.getValueOrUndefined(
      this._normalMap,
      time
    )
    result.frequency = this.frequency
    result.animationSpeed = this.animationSpeed
    result.amplitude = this.amplitude
    result.specularIntensity = this.specularIntensity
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
      (other instanceof WaterMaterialProperty &&
        Cesium.Property.equals(this._baseWaterColor, other._baseWaterColor))
    )
  }
}

Object.defineProperties(WaterMaterialProperty.prototype, {
  baseWaterColor: Cesium.createPropertyDescriptor('baseWaterColor'),
  blendColor: Cesium.createPropertyDescriptor('blendColor'),
  specularMap: Cesium.createPropertyDescriptor('specularMap'),
  normalMap: Cesium.createPropertyDescriptor('normalMap'),
})

export default WaterMaterialProperty
