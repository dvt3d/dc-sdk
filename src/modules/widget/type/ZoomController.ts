/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import { Cesium } from '../../../libs'
import Widget from '../Widget'
import State from '../../state/State'
import Icons from '../../icons'
import { DomUtil } from '../../utils'

/** Installs the zoom controller control on a viewer. */
class ZoomController extends Widget {
  /** Zoom in el used by ZoomController. */
  _zoomInEl: any

  /** Zoom out el used by ZoomController. */
  _zoomOutEl: any

  /** Refresh el used by ZoomController. */
  _refreshEl: any

  /**
   * Initializes ZoomController.
   */
  constructor() {
    super()
    this._wrapper = DomUtil.create('div', 'widget zoom-controller')
    this._zoomInEl = undefined
    this._zoomOutEl = undefined
    this._refreshEl = undefined
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this zoom controller.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Widget.getWidgetType('zoom_controller')
  }

  /**
   * Retrieves camera focus for ZoomController.
   * @param scene Cesium scene.
   * @returns The camera target in the requested reference frame.
   */
  _getCameraFocus(scene: C.Scene) {
    const ray = new Cesium.Ray(
      scene.camera.positionWC,
      scene.camera.directionWC
    )
    const intersections = Cesium.IntersectionTests.rayEllipsoid(
      ray,
      Cesium.Ellipsoid.WGS84
    )
    if (intersections) {
      return Cesium.Ray.getPoint(ray, intersections.start)
    }
    // Camera direction is not pointing at the globe, so use the ellipsoid horizon point as
    // the focal point.
    return Cesium.IntersectionTests.grazingAltitudeLocation(
      ray,
      Cesium.Ellipsoid.WGS84
    )
  }

  /**
   * Retrieves camera position for ZoomController.
   * @param camera Scene camera.
   * @param focus Focus.
   * @param scalar Scalar.
   * @returns Camera coordinates and orientation in geographic units.
   */
  _getCameraPosition(camera: C.Camera, focus: any, scalar: number) {
    const cartesian3Scratch = new Cesium.Cartesian3()
    let direction = Cesium.Cartesian3.subtract(
      focus,
      camera.position,
      cartesian3Scratch
    )
    let movementVector = Cesium.Cartesian3.multiplyByScalar(
      direction,
      scalar,
      cartesian3Scratch
    )
    return Cesium.Cartesian3.add(
      camera.position,
      movementVector,
      cartesian3Scratch
    )
  }

  /**
   * Zooms in for ZoomController.
   * @returns True.
   */
  _zoomIn() {
    let scene = this._viewer.scene
    let camera = scene.camera
    let sscc = scene.screenSpaceCameraController
    if (
      scene.mode === Cesium.SceneMode.MORPHING ||
      !sscc.enableInputs ||
      scene.mode === Cesium.SceneMode.COLUMBUS_VIEW
    ) {
      return true
    } else if (scene.mode === Cesium.SceneMode.SCENE2D) {
      camera.zoomIn(camera.positionCartographic.height * 0.5)
    } else if (scene.mode === Cesium.SceneMode.SCENE3D) {
      let focus = this._getCameraFocus(scene)
      let cameraPosition = this._getCameraPosition(camera, focus, 1 / 2)
      camera.flyTo({
        destination: cameraPosition,
        orientation: {
          heading: camera.heading,
          pitch: camera.pitch,
          roll: camera.roll,
        },
        duration: 0.5,
        convert: false,
      })
    }
  }

  /**
   * Provides refresh for ZoomController.
   */
  _refresh(): void {
    this._viewer.camera.flyHome(1.5)
  }

  /**
   * Zooms out for ZoomController.
   * @returns True.
   */
  _zoomOut() {
    let scene = this._viewer.scene
    let camera = scene.camera
    let sscc = scene.screenSpaceCameraController
    if (
      scene.mode === Cesium.SceneMode.MORPHING ||
      !sscc.enableInputs ||
      scene.mode === Cesium.SceneMode.COLUMBUS_VIEW
    ) {
      return true
    } else if (scene.mode === Cesium.SceneMode.SCENE2D) {
      camera.zoomOut(camera.positionCartographic.height)
    } else if (scene.mode === Cesium.SceneMode.SCENE3D) {
      let focus = this._getCameraFocus(scene)
      let cameraPosition = this._getCameraPosition(camera, focus, -1)
      camera.flyTo({
        destination: cameraPosition,
        orientation: {
          heading: camera.heading,
          pitch: camera.pitch,
          roll: camera.roll,
        },
        duration: 0.5,
        convert: false,
      })
    }
  }

  /**
   * Connects the widget to the viewer during installation.
   */
  _installHook(): void {
    const self = this
    Object.defineProperty(this._viewer, 'zoomController', {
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
   * Builds the DOM content shown inside the widget container.
   */
  _mountContent(): void {
    this._zoomInEl = DomUtil.parseDom(Icons.increase, true, 'zoom-in')
    this._refreshEl = DomUtil.parseDom(Icons.refresh, true, 'refresh')
    this._zoomOutEl = DomUtil.parseDom(Icons.decrease, true, 'zoom-out')
    this._wrapper.appendChild(this._zoomInEl)
    this._wrapper.appendChild(this._refreshEl)
    this._wrapper.appendChild(this._zoomOutEl)
    let self = this
    /**
     * Handles the onclick DOM event for ZoomController.
     */
    this._zoomInEl.onclick = () => {
      self._zoomIn()
    }
    /**
     * Handles the onclick DOM event for ZoomController.
     */
    this._refreshEl.onclick = () => {
      self._refresh()
    }
    /**
     * Handles the onclick DOM event for ZoomController.
     */
    this._zoomOutEl.onclick = () => {
      self._zoomOut()
    }
    this._ready = true
  }
}

Widget.registerType('zoom_controller')

export default ZoomController
