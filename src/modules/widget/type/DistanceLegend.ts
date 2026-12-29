/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import { Cesium } from '../../../libs'
import State from '../../state/State'
import { DomUtil } from '../../utils'
import { SceneEventType } from '../../event'
import Widget from '../Widget'

const geodesic = new Cesium.EllipsoidGeodesic()

const BASE = [1, 2, 3, 5]

const DIS = [
  ...BASE,
  ...BASE.map((item) => item * 10),
  ...BASE.map((item) => item * 100),
  ...BASE.map((item) => item * 1000),
  ...BASE.map((item) => item * 10000),
  ...BASE.map((item) => item * 100000),
  ...BASE.map((item) => item * 1000000),
]

/** Installs the distance legend control on a viewer. */
class DistanceLegend extends Widget {
  /** Label el used by DistanceLegend. */
  _labelEl: any

  /** Scale bar el used by DistanceLegend. */
  _scaleBarEl: any

  /** Last update used by DistanceLegend. */
  _lastUpdate: any

  /**
   * Initializes DistanceLegend.
   */
  constructor() {
    super()
    this._wrapper = DomUtil.create('div', 'widget distance-legend')
    this._labelEl = undefined
    this._scaleBarEl = undefined
    this._lastUpdate = Cesium.getTimestamp()
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this distance legend.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Widget.getWidgetType('distance_legend')
  }

  /**
   * Connects the widget to the viewer during installation.
   */
  _installHook(): void {
    const self = this
    Object.defineProperty(this._viewer, 'distanceLegend', {
      /**
       * Resolves the property from the installed widget instance.
       * @returns This instance for chaining.
       */
      get() {
        return self
      },
    })
  }

  /**
   * Subscribes to the input and scene events required while active.
   */
  _bindEvent(): void {
    this._viewer.on(SceneEventType.POST_RENDER, this._updateContent, this)
  }

  /**
   * Detaches the listeners installed for the active session.
   */
  _unbindEvent(): void {
    this._viewer.off(SceneEventType.POST_RENDER, this._updateContent, this)
  }

  /**
   * Updates content for DistanceLegend.
   * @param scene Cesium scene.
   * @param time Simulation time.
   */
  _updateContent(scene: C.Scene, time: C.JulianDate): void {
    let now = Cesium.getTimestamp()
    if (now < this._lastUpdate + 250) {
      return
    }
    if (!this._labelEl || !this._scaleBarEl) {
      return
    }
    this._lastUpdate = now
    let width = scene.canvas.width
    let height = scene.canvas.height
    let left = scene.camera.getPickRay(
      new Cesium.Cartesian2((width / 2) | 0, height - 1)
    )
    let right = scene.camera.getPickRay(
      new Cesium.Cartesian2((1 + width / 2) | 0, height - 1)
    )
    let leftPosition = left && scene.globe.pick(left, scene)
    let rightPosition = right && scene.globe.pick(right, scene)
    if (!leftPosition || !rightPosition) {
      return
    }
    geodesic.setEndPoints(
      scene.globe.ellipsoid.cartesianToCartographic(leftPosition),
      scene.globe.ellipsoid.cartesianToCartographic(rightPosition)
    )
    let pixelDistance = geodesic.surfaceDistance
    let maxBarWidth = 100
    let distance = 0
    for (let i = DIS.length - 1; i >= 0; --i) {
      if (DIS[i] / pixelDistance < maxBarWidth) {
        distance = DIS[i]
        break
      }
    }
    if (distance) {
      this._wrapper.style.visibility = 'visible'
      this._labelEl.innerHTML =
        distance >= 1000 ? `${distance / 1000} km` : `${distance} m`
      let barWidth = (distance / pixelDistance) | 0
      this._scaleBarEl.style.cssText = `width: ${barWidth}px; left: ${
        (125 - barWidth) / 2
      }px;`
    }
  }

  /**
   * Builds the DOM content shown inside the widget container.
   */
  _mountContent(): void {
    this._labelEl = DomUtil.create('div', 'label', this._wrapper)
    this._scaleBarEl = DomUtil.create('div', 'scale-bar', this._wrapper)
    this._wrapper.style.visibility = 'hidden'
    this._ready = true
  }
}

Widget.registerType('distance_legend')

export default DistanceLegend
