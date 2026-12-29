/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import type { EventCallback } from '../../../types'
import { Cesium } from '../../../libs'
import State from '../../state/State'
import { DomUtil } from '../../utils'
import Widget from '../Widget'

/** Installs the context menu control on a viewer. */
class ContextMenu extends Widget {
  /** Ul el used by ContextMenu. */
  _ulEl: any

  /** Cesium input handler released during teardown. */
  _handler: any

  /** Overlay used by ContextMenu. */
  _overlay: any

  /** Current location of the object. */
  _position: any

  /** Wgs84 position used by ContextMenu. */
  _wgs84Position: any

  /** Surface position used by ContextMenu. */
  _surfacePosition: any

  /** Wgs84 surface position used by ContextMenu. */
  _wgs84SurfacePosition: any

  /** Window position used by ContextMenu. */
  _windowPosition: any

  /** Instance id used by ContextMenu. */
  _instanceId: any

  /** Config used by ContextMenu. */
  _config: any

  /** Default menu used by ContextMenu. */
  _defaultMenu: any

  /** Overlay menu used by ContextMenu. */
  _overlayMenu: any

  /**
   * Initializes ContextMenu.
   */
  constructor() {
    super()
    this._wrapper = DomUtil.create('div', 'widget context-menu')
    this._ulEl = undefined
    this._handler = undefined
    this._overlay = undefined
    this._position = undefined
    this._wgs84Position = undefined
    this._surfacePosition = undefined
    this._wgs84SurfacePosition = undefined
    this._windowPosition = undefined
    this._instanceId = undefined
    this._config = {}
    this._defaultMenu = [
      {
        label: '飞到默认位置',
        /**
         * Provides callback for ContextMenu.
         */
        callback: () => {
          this._viewer.camera.flyHome(1.5)
        },
        context: this,
      },
      {
        label: '取消飞行',
        /**
         * Provides callback for ContextMenu.
         */
        callback: () => {
          this._viewer.camera.cancelFlight()
        },
        context: this,
      },
    ]
    this._overlayMenu = []
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this context menu.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Widget.getWidgetType('contextmenu')
  }

  /**
   * Updates the default_menu for this context menu.
   * @param menus Menus.
   */
  set DEFAULT_MENU(menus: Record<string, any>[]) {
    this._defaultMenu = menus
  }

  /**
   * Updates the config for this context menu.
   * @param config Config.
   */
  set config(config: Record<string, any>) {
    this._config = config
    config.customClass && this._setCustomClass()
  }

  /**
   * Connects the widget to the viewer during installation.
   */
  _installHook(): void {
    const self = this
    Object.defineProperty(this._viewer, 'contextMenu', {
      /**
       * Resolves the property from the installed widget instance.
       * @returns This instance for chaining.
       */
      get() {
        return self
      },
    })
    this._handler = new Cesium.ScreenSpaceEventHandler(this._viewer.canvas)
  }

  /**
   * Subscribes to the input and scene events required while active.
   */
  _bindEvent(): void {
    this._handler.setInputAction(
      (movement: C.ScreenSpaceEventHandler.PositionedEvent) => {
        this._onRightClick(movement)
      },
      Cesium.ScreenSpaceEventType.RIGHT_CLICK
    )

    this._handler.setInputAction(
      (movement: C.ScreenSpaceEventHandler.PositionedEvent) => {
        this._onClick(movement)
      },
      Cesium.ScreenSpaceEventType.LEFT_CLICK
    )
  }

  /**
   * Detaches the listeners installed for the active session.
   */
  _unbindEvent(): void {
    this._handler.removeInputAction(Cesium.ScreenSpaceEventType.RIGHT_CLICK)
    this._handler.removeInputAction(Cesium.ScreenSpaceEventType.LEFT_CLICK)
  }

  /**
   * Builds the DOM content shown inside the widget container.
   */
  _mountContent(): void {
    this._ulEl = DomUtil.create('ul', 'menu-list', this._wrapper)
    this._ready = true
  }

  /**
   * Mounts menu for ContextMenu.
   */
  _mountMenu(): void {
    while (this._ulEl.hasChildNodes()) {
      this._ulEl.removeChild(this._ulEl.firstChild)
    }
    // Add menu item
    if (this._overlayMenu && this._overlayMenu.length) {
      this._overlayMenu.forEach((item: any) => {
        this._addMenuItem(item.label, item.callback, item.context || this)
      })
    }

    if (this._defaultMenu && this._defaultMenu.length) {
      this._defaultMenu.forEach((item: any) => {
        this._addMenuItem(item.label, item.callback, item.context || this)
      })
    }
  }

  /**
   * Handles right click events for ContextMenu.
   * @param movement Movement.
   */
  _onRightClick(movement: C.ScreenSpaceEventHandler.PositionedEvent): void {
    if (!this._enable) {
      return
    }
    this._overlay = undefined
    let scene = this._viewer.scene
    this._windowPosition = movement.position
    let target = scene.pick(movement.position)
    if (scene.pickPositionSupported) {
      this._position = scene.pickPosition(movement.position)
    }

    if (this._position) {
      let c = Cesium.Ellipsoid.WGS84.cartesianToCartographic(this._position)
      if (c) {
        this._wgs84Position = {
          lng: Cesium.Math.toDegrees(c.longitude),
          lat: Cesium.Math.toDegrees(c.latitude),
          alt: c.height,
        }
      }
    }

    if (scene.mode === Cesium.SceneMode.SCENE3D) {
      let ray = scene.camera.getPickRay(movement.position)
      this._surfacePosition = ray && scene.globe.pick(ray, scene)
    } else {
      this._surfacePosition = scene.camera.pickEllipsoid(
        movement.position,
        Cesium.Ellipsoid.WGS84
      )
    }

    if (this._surfacePosition) {
      let c = Cesium.Ellipsoid.WGS84.cartesianToCartographic(
        this._surfacePosition
      )
      if (c) {
        this._wgs84SurfacePosition = {
          lng: Cesium.Math.toDegrees(c.longitude),
          lat: Cesium.Math.toDegrees(c.latitude),
          alt: c.height,
        }
      }
    }

    this._instanceId = target?.instanceId
    // for Entity
    if (target?.id instanceof Cesium.Entity) {
      let layer = this._viewer
        .getLayers()
        .filter((item: any) => item.layerId === target.id.layerId)[0]
      if (layer && layer.getOverlay) {
        this._overlay = layer.getOverlay(target.id.overlayId)
      }
    }

    // for Cesium3DTileFeature
    else if (target instanceof Cesium.Cesium3DTileFeature) {
      let layer = this._viewer
        .getLayers()
        .filter(
          (item: any) =>
            item.layerId === (target.tileset as { layerId?: string }).layerId
        )[0]
      if (layer && layer.getOverlay) {
        this._overlay = layer.getOverlay(
          (target.tileset as C.Cesium3DTileset & { overlayId: string })
            .overlayId
        )
      }
    }

    // for Cesium3DTileset
    else if (target?.primitive instanceof Cesium.Cesium3DTileset) {
      let layer = this._viewer
        .getLayers()
        .filter((item: any) => item.layerId === target.primitive.layerId)[0]
      if (layer && layer.getOverlay) {
        this._overlay = layer.getOverlay(target.primitive.overlayId)
      }
    }

    // for Primitive
    else if (target?.primitive) {
      let layer = this._viewer
        .getLayers()
        .filter((item: any) => item.layerId === target.primitive.layerId)[0]
      if (layer && layer.getOverlay) {
        this._overlay = layer.getOverlay(target.primitive.overlayId)
      }
    }

    this._overlayMenu = this._overlay?.contextMenu || []
    this._mountMenu()
    this._updateWindowCoord(movement.position)
  }

  /**
   * Handles click events for ContextMenu.
   * @param movement Movement.
   */
  _onClick(movement: C.ScreenSpaceEventHandler.PositionedEvent): void {
    this.hide()
  }

  /**
   * Updates window coord for ContextMenu.
   * @param windowCoord Window coord.
   */
  _updateWindowCoord(windowCoord: C.Cartesian2): void {
    let visibility = this._ulEl.hasChildNodes() ? 'visible' : 'hidden'
    let { x, y } = windowCoord
    let offset = this._getViewerOffset()
    x += offset.x
    y += offset.y
    this._wrapper.style.cssText = `
    visibility:${visibility};
    z-index:1;
    transform:translate3d(${Math.round(x)}px,${Math.round(y)}px, 0);
    `
  }

  /**
   * Configures custom class for ContextMenu.
   */
  _setCustomClass(): void {
    DomUtil.setClass(
      this._wrapper,
      `dc-context-menu ${this._config.customClass}`
    )
  }

  /**
   * Adds menu item for ContextMenu.
   * @param label Label content.
   * @param method Callback invoked for each matching item.
   * @param context Receiver used when invoking the callback.
   * @returns This instance for chaining.
   */
  _addMenuItem(label: string, method: EventCallback, context?: unknown): this {
    if (!label || !method) {
      return this
    }
    let menu = DomUtil.create('li', 'menu-item', null)
    let a = DomUtil.create('a', '', menu)
    a.innerHTML = label
    a.href = 'javascript:void(0)'
    let self = this
    if (method) {
      /**
       * Handles the onclick DOM event for ContextMenu.
       */
      a.onclick = () => {
        method.call(context, {
          windowPosition: self._windowPosition,
          position: self._position,
          wgs84Position: self._wgs84Position,
          surfacePosition: self._surfacePosition,
          wgs84SurfacePosition: self._wgs84SurfacePosition,
          overlay: self._overlay,
          instanceId: self._instanceId,
        })
        self.hide()
      }
    }
    this._ulEl.appendChild(menu)
    return this
  }
}

Widget.registerType('contextmenu')

export default ContextMenu
