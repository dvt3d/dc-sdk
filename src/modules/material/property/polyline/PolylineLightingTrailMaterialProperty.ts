/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import { Cesium } from '../../../../libs'
import MaterialProperty from '../../MaterialProperty'
import IMG from '../../../images/lighting.png'

/** Evaluates uniforms for the polyline lighting trail material. */
class PolylineLightingTrailMaterialProperty extends MaterialProperty {
  /** Image used by PolylineLightingTrailMaterialProperty. */
  _image: import('cesium').Property | undefined

  /** Unsubscribes from changes to the image property. */
  _imageSubscription: (() => void) | undefined

  /** Image used by PolylineLightingTrailMaterialProperty. */
  image:
    string | HTMLImageElement | HTMLCanvasElement | import('cesium').Property

  /**
   * Initializes PolylineLightingTrailMaterialProperty.
   * @param options Configuration options.
   */
  constructor(options: Record<string, any> = {}) {
    super(options)
    this._image = undefined
    this._imageSubscription = undefined
    this.image = IMG
  }

  /**
   * Returns the material type registered with Cesium.
   * @param time Simulation time.
   * @returns The Cesium material type name.
   */
  getType(time?: import('cesium').JulianDate): string {
    return Cesium.Material.PolylineLightingTrailType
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
    result.image = Cesium.Property.getValueOrUndefined(this._image, time)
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
      (other instanceof PolylineLightingTrailMaterialProperty &&
        Cesium.Property.equals(this._color, other._color) &&
        Cesium.Property.equals(this._speed, other._speed))
    )
  }
}

Object.defineProperties(PolylineLightingTrailMaterialProperty.prototype, {
  color: Cesium.createPropertyDescriptor('color'),
  speed: Cesium.createPropertyDescriptor('speed'),
  image: Cesium.createPropertyDescriptor('image'),
})

export default PolylineLightingTrailMaterialProperty
