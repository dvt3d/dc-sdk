/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import { Cesium } from '../../../libs'
import State from '../../state/State'
import Icons from '../../icons'
import { DomUtil } from '../../utils'
import Widget from '../Widget'

/** Installs the map split control on a viewer. */
class MapSplit extends Widget {
  /** Base layer used by MapSplit. */
  _baseLayer?: import('cesium').ImageryLayer

  /** Move active used by MapSplit. */
  _moveActive: boolean

  /**
   * Initializes MapSplit.
   */
  constructor() {
    super()
    this._wrapper = DomUtil.create('div', 'widget slider')
    this._baseLayer = undefined
    this._moveActive = false
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this map split.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Widget.getWidgetType('map_split')
  }

  /**
   * Connects the widget to the viewer during installation.
   */
  _installHook(): void {
    const self = this
    Object.defineProperty(this._viewer, 'mapSplit', {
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
    if (this._baseLayer) {
      this._viewer.scene.splitPosition =
        this._baseLayer.splitDirection > 0 ? 1 : 0
    } else {
      this._viewer.scene.splitPosition = 0
    }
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
   * Updates the MapSplit divider while the pointer is dragged.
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
   * Adds base layer for MapSplit.
   * @param baseLayer Base layer.
   * @param splitDirection Split direction.
   * @returns This instance for chaining.
   */
  addBaseLayer(
    baseLayer: import('../../../types').BaseLayerSource,
    splitDirection: number = 1
  ): this {
    if (!this._viewer || !this._enable) {
      return this
    }
    if (baseLayer) {
      this._baseLayer && this._viewer.imageryLayers.remove(this._baseLayer)
      this._baseLayer = Cesium.ImageryLayer.fromProviderAsync(
        Promise.resolve(baseLayer)
      )
      this._viewer.imageryLayers.add(this._baseLayer)
      this._baseLayer.splitDirection = splitDirection || 0
      this._viewer.scene.splitPosition =
        this._wrapper.offsetLeft / this._wrapper.parentElement.offsetWidth
    }
    return this
  }
}

Widget.registerType('map_split')

export default MapSplit
