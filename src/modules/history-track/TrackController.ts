/**
 * @Author : Caven Chen
 */

import type Viewer from '../viewer/Viewer'
import type Track from './Track'
import { Cesium } from '../../libs'
import { SceneEventType, TrackEventType } from '../event'
import State from '../state/State'
import TrackViewMode from './TrackViewMode'

/** TrackController manages track controller state and operations. */
class TrackController {
  /** Viewer that owns the current session. */
  _viewer!: Viewer

  /** Cache used by TrackController. */
  _cache: any

  /** Delegete used by TrackController. */
  _delegate: import('cesium').CustomDataSource

  /** Actived track used by TrackController. */
  _activedTrack: any

  /** View option used by TrackController. */
  _viewOption: any

  /** Stop time used by TrackController. */
  _stopTime: any

  /** Current lifecycle state. */
  _state: string | undefined

  /**
   * Initializes TrackController with its Cesium CustomDataSource instance.
   * @param viewer Owning viewer.
   */
  constructor(viewer: Viewer) {
    this._viewer = viewer
    this._cache = {}
    this._delegate = new Cesium.CustomDataSource('history-track-layer')
    this._viewer.dataSources.add(this._delegate)
    this._activedTrack = undefined
    this._viewOption = {}
    this._stopTime = undefined
    this._state = State.INITIALIZED
  }

  /**
   * Returns the underlying Cesium object for this track controller.
   * @returns Underlying Cesium object.
   */
  get delegate(): import('cesium').EntityCollection {
    return this._delegate.entities
  }

  /**
   * Returns the current lifecycle state for this track controller.
   * @returns Current lifecycle state.
   */
  get state(): string | undefined {
    return this._state
  }

  /**
   * Synchronizes the display with the scene after a frame is rendered.
   */
  _onPostRender(): void {
    Object.keys(this._cache).forEach((key) => {
      let track = this._cache[key]
      track.trackEvent &&
        track.trackEvent.fire(TrackEventType.POST_RENDER, {
          viewer: this._viewer,
          viewOption: this._viewOption,
        })
    })
    this._viewer.scene.requestRender()
  }

  /**
   * Adds track for TrackController.
   * @param track Track.
   * @returns This instance for chaining.
   */
  addTrack(track: Track): this {
    if (
      track &&
      track.trackEvent &&
      // eslint-disable-next-line no-prototype-builtins
      !this._cache.hasOwnProperty(track.trackId)
    ) {
      track.trackEvent.fire(TrackEventType.ADD, this)
      this._cache[track.trackId] = track
    }
    return this
  }

  /**
   * Adds tracks for TrackController.
   * @param tracks Tracks.
   * @returns This instance for chaining.
   */
  addTracks(tracks: Track[]): this {
    if (Array.isArray(tracks)) {
      tracks.forEach((item) => {
        this.addTrack(item)
      })
    }
    return this
  }

  /**
   * Returns a track.
   * @param id Application identifier.
   * @returns The track matching the identifier, if available.
   */
  getTrack(id: string) {
    let filters = this.getTracks().filter((item) => item.id === id)
    return filters && filters.length ? filters[0] : undefined
  }

  /**
   * Removes a track.
   * @param track Track.
   * @returns This instance for chaining.
   */
  removeTrack(track: Track): this {
    if (
      track &&
      track.trackEvent &&
      // eslint-disable-next-line no-prototype-builtins
      this._cache.hasOwnProperty(track.trackId)
    ) {
      track.trackEvent.fire(TrackEventType.REMOVE, this)
      delete this._cache[track.trackId]
    }
    return this
  }

  /**
   * Retrieves tracks for TrackController.
   * @returns The tracks currently managed by the controller.
   */
  getTracks() {
    let result: Track[] = []
    Object.keys(this._cache).forEach((key) => {
      result.push(this._cache[key])
    })
    return result
  }

  /**
   * Plays the track controller.
   * @returns This instance for chaining.
   */
  play(): this {
    let now = Cesium.JulianDate.now()
    Object.keys(this._cache).forEach((key) => {
      let track = this._cache[key]
      track.startTime = now
      track.viewed = false
    })
    this._activedTrack = undefined
    this._stopTime = undefined
    this._viewer.off(SceneEventType.POST_RENDER, this._onPostRender, this)
    this._viewer.on(SceneEventType.POST_RENDER, this._onPostRender, this)
    this._state = State.PLAY
    return this
  }

  /**
   * Pauses the track controller.
   * @returns This instance for chaining.
   */
  pause(): this {
    this._stopTime = Cesium.JulianDate.now()
    this._viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY)
    this._viewer.delegate.trackedEntity = undefined
    this._viewer.off(SceneEventType.POST_RENDER, this._onPostRender, this)
    this._state = State.PAUSE
    return this
  }

  /**
   * Restores the track controller.
   * @returns This instance for chaining.
   */
  restore(): this {
    if (this._state !== State.PAUSE) {
      return this
    }
    if (this._stopTime) {
      let now = Cesium.JulianDate.now()
      Object.keys(this._cache).forEach((key) => {
        let track = this._cache[key]
        track.trackEvent.fire(TrackEventType.RESET_TIME_LINE, {
          stopTime: this._stopTime,
          duration: Cesium.JulianDate.secondsDifference(now, this._stopTime),
        })
      })
    }
    this._viewer.off(SceneEventType.POST_RENDER, this._onPostRender, this)
    this._viewer.on(SceneEventType.POST_RENDER, this._onPostRender, this)
    this._state = State.PLAY
    return this
  }

  // /**
  //  *
  //  * @param speed
  //  * @returns {TrackController}
  //  */
  // changeSpeed(speed) {
  //   this._viewer.clock.multiplier = speed
  //   return this
  // }

  /**
   * Follows the selected track with the requested camera settings.
   * @param track Track.
   * @param viewOption View option.
   * @returns This instance for chaining.
   */
  viewTrack(track: Track, viewOption: Record<string, any> = {}): this {
    // eslint-disable-next-line no-prototype-builtins
    if (!this._cache.hasOwnProperty(track.trackId)) {
      throw new Error('TrackController: track does not added ')
    }
    this._viewOption = viewOption
    if (this._activedTrack) {
      this._activedTrack.viewed = false
    }
    track.viewed = true
    this._activedTrack = track
    if (viewOption.mode === TrackViewMode.FREE) {
      this._viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY)
      this._viewer.delegate.trackedEntity = undefined
    }
    return this
  }

  /**
   * Stops camera tracking of the active entity.
   * @param track Track.
   * @returns This instance for chaining.
   */
  releaseTrack(track: Track): this {
    // eslint-disable-next-line no-prototype-builtins
    if (!this._cache.hasOwnProperty(track.trackId)) {
      throw new Error('TrackController: track does not added ')
    }
    if (track.viewed) {
      track.viewed = false
    }
    this._activedTrack = undefined
    this._viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY)
    this._viewer.delegate.trackedEntity = undefined
    return this
  }

  /**
   * Clears the track controller.
   * @returns This instance for chaining.
   */
  clear(): this {
    Object.keys(this._cache).forEach((key) => {
      this.removeTrack(this._cache[key])
    })
    this._activedTrack && (this._activedTrack.viewed = false)
    this._activedTrack = undefined
    this._viewer.off(SceneEventType.POST_RENDER, this._onPostRender, this)
    this._viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY)
    this._viewer.delegate.trackedEntity = undefined
    return this
  }
}

export default TrackController
