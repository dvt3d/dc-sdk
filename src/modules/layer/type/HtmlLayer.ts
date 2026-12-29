/**
 * @Author : Caven Chen
 */

import type Viewer from '../../viewer/Viewer'
import { Cesium } from '../../../libs'
import State from '../../state/State'
import { DomUtil } from '../../utils'
import { Transform } from '../../transform'
import Layer from '../Layer'

/** Adds html layer data to the scene. */
class HtmlLayer extends Layer<HTMLDivElement> {
  /** Render remove callback used by HtmlLayer. */
  _renderRemoveCallback: any

  /**
   * Initializes HtmlLayer.
   * @param id Application identifier.
   */
  constructor(id?: string) {
    super(id)
    this._delegate = DomUtil.create('div', 'html-layer', undefined)
    this._delegate.setAttribute('id', this._id)
    this._renderRemoveCallback = undefined
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this html layer.
   * @returns Registered type identifier.
   */
  get type(): string {
    return Layer.getLayerType('html')
  }

  /**
   * Updates the visibility flag for this html layer.
   * @param show Visibility flag.
   */
  set show(show: boolean) {
    this._show = show
    this._delegate.style.visibility = this._show ? 'visible' : 'hidden'
    Object.keys(this._cache).forEach((key) => {
      this._cache[key].show = show
    })
  }

  /**
   * Returns the visibility flag for this html layer.
   * @returns Visibility flag.
   */
  get show(): boolean {
    return this._show
  }

  /**
   * Attaches the underlying objects to their parent and updates the lifecycle state.
   * @param viewer Owning viewer.
   */
  _onAdd(viewer: Viewer): void {
    this._viewer = viewer
    this._viewer.layerContainer.appendChild(this._delegate)
    let scene = this._viewer.scene
    this._renderRemoveCallback = scene.postRender.addEventListener(() => {
      let cp = this._viewer.camera.positionWC
      let cd = this._viewer.camera.direction
      const offset = this._viewer.getOffset()
      this.eachOverlay((item: any) => {
        if (item && item.position) {
          let position = Transform.transformWGS84ToCartesian(item.position)
          let up = scene.globe.ellipsoid.geodeticSurfaceNormal(
            position,
            new Cesium.Cartesian3()
          )
          let windowCoord = Cesium.SceneTransforms.worldToWindowCoordinates(
            scene,
            position
          )

          if (windowCoord) {
            windowCoord.x += offset.x
            windowCoord.y += offset.y
          }
          item._updateStyle(
            windowCoord,
            Cesium.Cartesian3.distance(position, cp),
            Cesium.Cartesian3.dot(cd, up) <= 0
          )
        }
      }, this)
    }, this)
    this._state = State.ADDED
  }

  /**
   * Detaches the underlying objects and updates the lifecycle state.
   */
  _onRemove(): void {
    this._renderRemoveCallback && this._renderRemoveCallback()
    this._viewer.layerContainer.removeChild(this._delegate)
    this._state = State.REMOVED
  }

  /**
   * Clears the html layer.
   * @returns This instance for chaining.
   */
  clear(): this {
    this._detachOverlays()
    while (this._delegate.hasChildNodes()) {
      this._delegate.removeChild(this._delegate.firstChild)
    }
    this._state = State.CLEARED
    return this
  }
}

Layer.registerType('html')

export default HtmlLayer
