/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import { Cesium } from '../../libs'

/** MaterialProperty manages material property state and operations. */
class MaterialProperty {
  /** Raised when a material property changes. */
  _definitionChanged: C.Event

  /** Color property evaluated at render time. */
  _color: import('cesium').Property | undefined

  /** Unsubscribes from changes to the color property. */
  _colorSubscription: (() => void) | undefined

  /** Speed used by MaterialProperty. */
  _speed: import('cesium').Property | undefined

  /** Unsubscribes from changes to the speed property. */
  _speedSubscription: (() => void) | undefined

  /** Color used by MaterialProperty. */
  color: import('cesium').Color | import('cesium').Property

  /** Speed used by MaterialProperty. */
  speed: number

  /**
   * Initializes MaterialProperty with its Cesium Event instance.
   * @param options Configuration options.
   */
  constructor(options: Record<string, any> = {}) {
    this._definitionChanged = new Cesium.Event()
    this._color = undefined
    this._colorSubscription = undefined
    this._speed = undefined
    this._speedSubscription = undefined
    this.color = options.color || Cesium.Color.fromBytes(0, 255, 255, 255)
    this.speed = options.speed || 1
  }

  /**
   * Returns the time independence of the material for this material property.
   * @returns Time independence of the material.
   */
  get isConstant(): boolean {
    return false
  }

  /**
   * Returns the event raised when a material property changes for this material property.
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
  getType(time?: import('cesium').JulianDate): string | null {
    return null
  }

  /**
   * Evaluates the material uniforms at the requested simulation time.
   * @param time Simulation time.
   * @param result Optional object to reuse for the result.
   * @returns The populated uniform values.
   */
  getValue(time: C.JulianDate, result?: Record<string, any>) {
    result = result ?? {}
    return result
  }

  /**
   * Tests whether the supplied instance represents the same property values.
   * @param other Instance to compare.
   * @returns Whether both instances describe the same values.
   */
  equals(other: unknown): boolean {
    return this === other
  }
}

export default MaterialProperty
