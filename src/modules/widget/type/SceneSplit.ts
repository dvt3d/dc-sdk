/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import { Cesium } from '../../../libs'
import Widget from '../Widget'
import State from '../../state/State'
import Icons from '../../icons'
import { DomUtil } from '../../utils'

/** Installs the scene split control on a viewer. */
class SceneSplit extends Widget {
  /** Tileset used by SceneSplit. */
  _tileset: any

  /** Base layer used by SceneSplit. */
  _baseLayer?: import('cesium').ImageryLayer

  /** Move active used by SceneSplit. */
  _moveActive: boolean

  /**
   * Initializes SceneSplit.
   */
  constructor() {
    super()
    this._wrapper = DomUtil.create('div', 'widget slider')
    this._tileset = undefined
    this._baseLayer = undefined
    this._moveActive = false
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this scene split.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Widget.getWidgetType('scene_split')
  }

  /**
   * Connects the widget to the viewer during installation.
   */
  _installHook(): void {
    const self = this
    Object.defineProperty(this._viewer, 'sceneSplit', {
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
    this._viewer.scene.splitPosition = 0.5
    this._wrapper.style.left = '50%'
  }

  /**
   * Detaches the listeners installed for the active session.
   */
  _unbindEvent(): void {
    this._viewer.scene.splitPosition = 1
  }

  /**
   * Builds the DOM content shown inside the widget container.
   */
  _mountContent(): void {
    let splitter = DomUtil.parseDom(
      Icons.splitter,
      true,
      'splitter'
    ) as HTMLElement
    this._wrapper.appendChild(splitter)
    let handler = new Cesium.ScreenSpaceEventHandler(splitter)
    let self = this
    handler.setInputAction(() => {
      self._moveActive = true
    }, Cesium.ScreenSpaceEventType.LEFT_DOWN)
    handler.setInputAction(() => {
      self._moveActive = true
    }, Cesium.ScreenSpaceEventType.PINCH_START)

    handler.setInputAction(
      (movement: C.ScreenSpaceEventHandler.MotionEvent) => {
        self._moveHandler(movement)
      },
      Cesium.ScreenSpaceEventType.MOUSE_MOVE
    )

    handler.setInputAction(
      (movement: C.ScreenSpaceEventHandler.MotionEvent) => {
        self._moveHandler(movement)
      },
      Cesium.ScreenSpaceEventType.PINCH_MOVE
    )

    handler.setInputAction(() => {
      self._moveActive = false
    }, Cesium.ScreenSpaceEventType.LEFT_UP)
    handler.setInputAction(() => {
      self._moveActive = false
    }, Cesium.ScreenSpaceEventType.PINCH_END)
    this._ready = true
  }

  /**
   * Updates the SceneSplit divider while the pointer is dragged.
   * @param movement Movement.
   */
  _moveHandler(movement: C.ScreenSpaceEventHandler.MotionEvent): void {
    if (!this._moveActive || !this._enable) {
      return
    }
    let relativeOffset = movement.endPosition.x
    let splitPosition =
      (this._wrapper.offsetLeft + relativeOffset) /
      this._wrapper.parentElement.offsetWidth
    this._wrapper.style.left = 100.0 * splitPosition + '%'
    this._viewer.scene.splitPosition = splitPosition
  }

  /**
   * Adds tileset for SceneSplit.
   * @param tileset Tileset.
   * @returns This instance for chaining.
   */
  addTileset(
    tileset: C.Cesium3DTileset | import('../../overlay/model/Tileset').default
  ): this {
    if (!this._viewer || !this._enable) {
      return this
    }
    if (tileset) {
      this._tileset && this._viewer.scene.primitives.remove(this._tileset)
      Promise.resolve('delegate' in tileset ? tileset.delegate : tileset).then(
        (tileset) => {
          this._tileset = this._viewer.scene.primitives.add(tileset)
        }
      )
    }
    return this
  }

  /**
   * Adds base layer for SceneSplit.
   * @param baseLayer Base layer.
   * @returns This instance for chaining.
   */
  addBaseLayer(baseLayer: import('../../../types').BaseLayerSource): this {
    if (!this._viewer || !this._enable) {
      return this
    }
    if (baseLayer) {
      this._baseLayer && this._viewer.imageryLayers.remove(this._baseLayer)
      Promise.resolve(baseLayer).then((provider) => {
        this._baseLayer =
          this._viewer.imageryLayers.addImageryProvider(provider)
        this._baseLayer.splitDirection = 1
      })
    }
    return this
  }
}

Widget.registerType('scene_split')

export default SceneSplit
