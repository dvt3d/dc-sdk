/**
 * @Author : Caven Chen
 */

import type Viewer from '../viewer/Viewer'
import { Cesium } from '../../libs'
import { SceneEventType, PathEventType } from '../event'

/** RoamingController manages roaming controller state and operations. */
class RoamingController {
  /** Viewer that owns the current session. */
  _viewer!: Viewer

  /** View option used by RoamingController. */
  _viewOption: any

  /** Cache used by RoamingController. */
  _cache: any

  /** Actived path used by RoamingController. */
  _activedPath: any

  /**
   * Initializes RoamingController.
   * @param viewer Owning viewer.
   */
  constructor(viewer: Viewer) {
    this._viewer = viewer
    this._viewOption = {}
    this._cache = {}
    this._activedPath = undefined
  }

  /**
   * Synchronizes the display with the scene after a frame is rendered.
   * @returns False when the operation stops before completion.
   */
  _onPostRender() {
    if (!this._activedPath) {
      return false
    }
    this._activedPath.pathEvent &&
      this._activedPath.pathEvent.fire(PathEventType.POST_RENDER, {
        viewer: this._viewer,
        viewOption: this._viewOption,
      })
  }

  /**
   * Adds path for RoamingController.
   * @param path Path descriptor.
   * @returns This instance for chaining.
   */
  addPath(path: import('./RoamingPath').default): this {
    if (path && !this._cache.hasOwnProperty(path.pathId)) {
      path.pathEvent.fire(PathEventType.ADD)
      this._cache[path.pathId] = path
    }
    return this
  }

  /**
   * Adds paths for RoamingController.
   * @param paths Paths.
   * @returns This instance for chaining.
   */
  addPaths(paths: import('./RoamingPath').default[]): this {
    if (Array.isArray(paths)) {
      paths.forEach((item) => {
        this.addPath(item)
      })
    }
    return this
  }

  /**
   * Removes path for RoamingController.
   * @param path Path descriptor.
   * @returns This instance for chaining.
   */
  removePath(path: import('./RoamingPath').default): this {
    if (path && this._cache.hasOwnProperty(path.pathId)) {
      delete this._cache[path.pathId]
      path.pathEvent.fire(PathEventType.REMOVE)
    }
    return this
  }

  /**
   * Retrieves path for RoamingController.
   * @param id Application identifier.
   * @returns The roaming path associated with the identifier.
   */
  getPath(id: string) {
    let filters = this.getPaths().filter((item) => item.id === id)
    return filters && filters.length ? filters[0] : undefined
  }

  /**
   * Retrieves paths for RoamingController.
   * @returns The paths registered with this controller.
   */
  getPaths() {
    const result: import('./RoamingPath').default[] = []
    Object.keys(this._cache).forEach((key) => {
      result.push(this._cache[key])
    })
    return result
  }

  /**
   * Activates the roaming controller.
   * @param path Path descriptor.
   * @param viewOption View option.
   * @returns This instance for chaining.
   */
  activate(
    path: import('./RoamingPath').default,
    viewOption: Record<string, any> = {}
  ): this {
    if (
      !path ||
      path?.pathId === this._activedPath?.pathId ||
      !this._cache.hasOwnProperty(path?.pathId)
    ) {
      return this
    }
    this._viewOption = viewOption
    this._activedPath && this.deactivate()
    this._activedPath = path
    this._activedPath.pathEvent &&
      this._activedPath.pathEvent.fire(PathEventType.RESET_TIME_LINE)
    this._viewer.on(SceneEventType.POST_RENDER, this._onPostRender, this)
    return this
  }

  /**
   * Deactivates the roaming controller.
   * @returns This instance for chaining.
   */
  deactivate(): this {
    this._activedPath && (this._activedPath.actived = false)
    this._activedPath = undefined
    this._viewer.off(SceneEventType.POST_RENDER, this._onPostRender, this)
    this._viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY)
    return this
  }

  /**
   * Clears the roaming controller.
   * @returns This instance for chaining.
   */
  clear(): this {
    this._cache = {}
    this._activedPath && (this._activedPath.actived = false)
    this._activedPath = undefined
    this._viewer.off(SceneEventType.POST_RENDER, this._onPostRender, this)
    this._viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY)
    return this
  }
}

export default RoamingController
