/**
 * @Author : Caven Chen
 */

import { Cesium } from '../../../libs'
import Widget from '../Widget'
import State from '../../state/State'
import { DomUtil } from '../../utils'
import { MouseEventType, SceneEventType } from '../../event'

/** Installs the location bar control on a viewer. */
class LocationBar extends Widget {
  /** Mouse el used by LocationBar. */
  _mouseEl: any

  /** Camera el used by LocationBar. */
  _cameraEl: any

  /** Fps el used by LocationBar. */
  _fpsEl: any

  /** Ms el used by LocationBar. */
  _msEl: any

  /** Last mouse sample time used by LocationBar. */
  _lastMouseSampleTime: any

  /** Last camera sample time used by LocationBar. */
  _lastCameraSampleTime: any

  /** Last fps sample time used by LocationBar. */
  _lastFpsSampleTime: any

  /** Last ms sample time used by LocationBar. */
  _lastMsSampleTime: any

  /** Fps frame count used by LocationBar. */
  _fpsFrameCount: number

  /** Ms frame count used by LocationBar. */
  _msFrameCount: number

  /**
   * Initializes LocationBar.
   */
  constructor() {
    super()
    this._wrapper = DomUtil.create('div', 'widget location-bar')
    this._mouseEl = undefined
    this._cameraEl = undefined
    this._fpsEl = undefined
    this._msEl = undefined
    this._lastMouseSampleTime = Cesium.getTimestamp()
    this._lastCameraSampleTime = Cesium.getTimestamp()
    this._lastFpsSampleTime = Cesium.getTimestamp()
    this._lastMsSampleTime = Cesium.getTimestamp()
    this._fpsFrameCount = 0
    this._msFrameCount = 0
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this location bar.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Widget.getWidgetType('location_bar')
  }

  /**
   * Connects the widget to the viewer during installation.
   */
  _installHook(): void {
    const self = this
    Object.defineProperty(this._viewer, 'locationBar', {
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
    this._viewer.on(MouseEventType.MOUSE_MOVE, this._onMove, this)
    this._viewer.on(SceneEventType.CAMERA_CHANGED, this._onCameraChanged, this)
    this._viewer.on(SceneEventType.POST_UPDATE, this._onPostUpdate, this)
  }

  /**
   * Detaches the listeners installed for the active session.
   */
  _unbindEvent(): void {
    this._viewer.off(MouseEventType.MOUSE_MOVE, this._onMove, this)
    this._viewer.off(SceneEventType.CAMERA_CHANGED, this._onCameraChanged, this)
    this._viewer.off(SceneEventType.POST_UPDATE, this._onPostUpdate, this)
  }

  /**
   * Builds the DOM content shown inside the widget container.
   */
  _mountContent(): void {
    this._mouseEl = DomUtil.create('div', 'mouse-bar', this._wrapper)
    this._cameraEl = DomUtil.create('div', 'camera-bar', this._wrapper)
    this._msEl = DomUtil.create('div', 'ms-bar', this._wrapper)
    this._fpsEl = DomUtil.create('div', 'fps-bar', this._wrapper)
    this._ready = true
  }

  /**
   * Handles move events for LocationBar.
   * @param e Event dispatched by the active input handler.
   */
  _onMove(e: any): void {
    let now = Cesium.getTimestamp()
    if (now < this._lastMouseSampleTime + 300) {
      return
    }

    let position = e.wgs84SurfacePosition
    this._mouseEl.innerHTML = `
      <span>经度：${position?.lng.toFixed(8) || Number.NaN}</span>
      <span>纬度：${position?.lat.toFixed(8) || Number.NaN}</span>
      <span>海拔：${position?.alt.toFixed(2) || Number.NaN} 米</span>`
    this._lastMouseSampleTime = now
  }

  /**
   * Handles camera changed events for LocationBar.
   */
  _onCameraChanged(): void {
    let now = Cesium.getTimestamp()
    if (now < this._lastCameraSampleTime + 300) {
      return
    }
    let cameraPosition = this._viewer.cameraPosition
    this._cameraEl.innerHTML = `
      <span>视角：${(+cameraPosition.pitch).toFixed(2)}</span>
      <span>视高：${(+cameraPosition.alt).toFixed(2)} 米</span>
    `
    this._lastCameraSampleTime = now
  }

  /**
   * Handles post update events for LocationBar.
   */
  _onPostUpdate(): void {
    let now = Cesium.getTimestamp()

    // ms
    this._msFrameCount++
    let msElapsedTime = now - this._lastMsSampleTime
    if (msElapsedTime > 200) {
      let ms = (msElapsedTime / this._msFrameCount).toFixed(2)
      this._msEl.innerHTML = `<span>${ms} MS</span>`
      this._lastMsSampleTime = now
      this._msFrameCount = 0
    }

    // fps
    this._fpsFrameCount++
    let fpsElapsedTime = now - this._lastFpsSampleTime
    if (fpsElapsedTime > 1000) {
      let fps = ((this._fpsFrameCount * 1000) / fpsElapsedTime) | 0
      this._fpsEl.innerHTML = `<span>${fps} FPS</span>`
      this._lastFpsSampleTime = now
      this._fpsFrameCount = 0
    }
  }
}

Widget.registerType('location_bar')

export default LocationBar
