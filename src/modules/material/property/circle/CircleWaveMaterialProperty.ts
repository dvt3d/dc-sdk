/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import { Cesium } from '../../../../libs'
import MaterialProperty from '../../MaterialProperty'

/** Evaluates uniforms for the circle wave material. */
class CircleWaveMaterialProperty extends MaterialProperty {
  /** Count used by CircleWaveMaterialProperty. */
  _count: import('cesium').Property | undefined

  /** Gradient used by CircleWaveMaterialProperty. */
  _gradient: import('cesium').Property | undefined

  /** Count used by CircleWaveMaterialProperty. */
  count: number | import('cesium').Property

  /** Gradient used by CircleWaveMaterialProperty. */
  gradient: number | import('cesium').Property

  /**
   * Initializes CircleWaveMaterialProperty.
   * @param options Configuration options.
   */
  constructor(options: Record<string, any> = {}) {
    super(options)
    this.count = Math.max(options.count || 3, 1)
    this.gradient = Cesium.Math.clamp(options.gradient || 0.1, 0, 1)
  }

  /**
   * Returns the time independence of the material for this circle wave material property.
   * @returns Time independence of the material.
   */
  get isConstant(): boolean {
    return false
  }

  /**
   * Returns the event raised when a material property changes for this circle wave material property.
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
    return Cesium.Material.CircleWaveType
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
    result.count = Cesium.Property.getValueOrUndefined(this._count, time)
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
      (other instanceof CircleWaveMaterialProperty &&
        Cesium.Property.equals(this._color, other._color) &&
        Cesium.Property.equals(this._speed, other._speed) &&
        Cesium.Property.equals(this._count, other._count) &&
        Cesium.Property.equals(this._gradient, other._gradient))
    )
  }
}

Object.defineProperties(CircleWaveMaterialProperty.prototype, {
  color: Cesium.createPropertyDescriptor('color'),
  speed: Cesium.createPropertyDescriptor('speed'),
  count: Cesium.createPropertyDescriptor('count'),
  gradient: Cesium.createPropertyDescriptor('gradient'),
})

export default CircleWaveMaterialProperty
