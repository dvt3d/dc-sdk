/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import type { EventKey, EventCallback } from '../../../types'
import { TileSetEventType } from '../EventType'
import Event from '../Event'

/** Routes tileset event callbacks to their listeners. */
class TilesetEvent extends Event {
  /** Tileset used by TilesetEvent. */
  _tileset: Promise<C.Cesium3DTileset>

  /**
   * Initializes TilesetEvent.
   * @param tileset Tileset.
   */
  constructor(tileset: Promise<C.Cesium3DTileset>) {
    super(TileSetEventType)
    this._tileset = tileset
  }

  /**
   * Registers a listener for the requested event type.
   * @param type Registered type identifier.
   * @param callback Callback to invoke.
   * @param context Receiver used when invoking the callback.
   * @returns Null.
   */
  on(type: EventKey, callback: EventCallback, context?: unknown) {
    this._tileset.then((tileset: C.Cesium3DTileset) => {
      switch (type) {
        case TileSetEventType.INITIAL_TILES_LOADED:
          tileset.initialTilesLoaded.addEventListener(callback, context || this)
          break
        case TileSetEventType.ALL_TILES_LOADED:
          tileset.allTilesLoaded.addEventListener(callback, context || this)
          break
        case TileSetEventType.LOAD_PROGRESS:
          tileset.loadProgress.addEventListener(callback, context || this)
          break
        case TileSetEventType.TILE_FAILED:
          tileset.tileFailed.addEventListener(callback, context || this)
          break
        case TileSetEventType.TILE_LOAD:
          tileset.tileLoad.addEventListener(callback, context || this)
          break
        case TileSetEventType.TILE_UNLOAD:
          tileset.tileUnload.addEventListener(callback, context || this)
          break
        case TileSetEventType.TILE_VISIBLE:
          tileset.tileVisible.addEventListener(callback, context || this)
          break
        default:
          break
      }
    })
    return null
  }

  /**
   * Unsubscribes a listener using its original callback and context.
   * @param type Registered type identifier.
   * @param callback Callback to invoke.
   * @param context Receiver used when invoking the callback.
   * @returns True.
   */
  off(type: EventKey, callback: EventCallback, context?: unknown): boolean {
    this._tileset.then((tileset: C.Cesium3DTileset) => {
      switch (type) {
        case TileSetEventType.INITIAL_TILES_LOADED:
          tileset.initialTilesLoaded.removeEventListener(
            callback,
            context || this
          )
          break
        case TileSetEventType.ALL_TILES_LOADED:
          tileset.allTilesLoaded.removeEventListener(callback, context || this)
          break
        case TileSetEventType.LOAD_PROGRESS:
          tileset.loadProgress.removeEventListener(callback, context || this)
          break
        case TileSetEventType.TILE_FAILED:
          tileset.tileFailed.removeEventListener(callback, context || this)
          break
        case TileSetEventType.TILE_LOAD:
          tileset.tileLoad.removeEventListener(callback, context || this)
          break
        case TileSetEventType.TILE_UNLOAD:
          tileset.tileUnload.removeEventListener(callback, context || this)
          break
        case TileSetEventType.TILE_VISIBLE:
          tileset.tileVisible.removeEventListener(callback, context || this)
          break
        default:
          break
      }
    })
    return true
  }
}

export default TilesetEvent
