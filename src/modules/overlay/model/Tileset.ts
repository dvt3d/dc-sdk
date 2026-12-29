/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import type { PositionLike, EventKey, EventCallback } from '../../../types'
import { Cesium } from '../../../libs'
import Overlay from '../Overlay'
import Parse from '../../parse/Parse'
import State from '../../state/State'
import { TilesetEvent } from '../../event'

/** Renders a tileset overlay on a map layer. */
class Tileset extends Overlay<Promise<C.Cesium3DTileset>> {
  /** Tileset event used by Tileset. */
  _tilesetEvent: TilesetEvent

  /** Removes the current tile visibility listener. */
  _tileVisibleCallback?: () => void

  /** Properties used by Tileset. */
  _properties: any

  /**
   * Initializes Tileset.
   * @param url Resource URL.
   * @param options Configuration options.
   */
  constructor(url: string | C.Resource, options: Record<string, any> = {}) {
    super()
    this._delegate = Cesium.Cesium3DTileset.fromUrl(url, options)
    this._tilesetEvent = new TilesetEvent(this._delegate)
    this._tileVisibleCallback = undefined
    this._properties = undefined
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this tileset.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('tileset')
  }

  /**
   * Updates the visibility flag for this tileset.
   * @param show Visibility flag.
   */
  set show(show: boolean) {
    this._show = show
    this._delegate.then((tileset: C.Cesium3DTileset) => {
      tileset.show = show
    })
  }

  /** Returns the requested visibility while the tileset is loading.
   * @returns Whether the object is visible.
   */
  get show(): boolean {
    return this._show
  }

  /** Releases the tile listener before the tileset is discarded. */
  _removedHook(): void {
    this._tileVisibleCallback?.()
    this._tileVisibleCallback = undefined
  }

  /**
   * Replaces the listener used to apply per-feature overrides to visible tiles.
   */
  _bindVisibleEvent(): void {
    this._delegate.then((tileset: C.Cesium3DTileset) => {
      this._tileVisibleCallback?.()
      this._tileVisibleCallback = tileset.tileVisible.addEventListener(
        this._updateTile,
        this
      )
    })
  }

  /**
   * Updates tile.
   * @param tile Tile.
   */
  _updateTile(tile: C.Cesium3DTile): void {
    let content = tile.content
    // sets properties
    for (let i = 0; i < content.featuresLength; i++) {
      let feature = content.getFeature(i)
      if (this._properties && this._properties.length) {
        this._properties.forEach((property: any) => {
          if (
            feature.hasProperty(property['key']) &&
            feature.getProperty(property['key']) === property['keyValue']
          ) {
            feature.setProperty(
              property['propertyName'],
              property['propertyValue']
            )
          }
        })
      }
    }
  }

  /**
   * Invokes the callback after the tileset finishes loading.
   * @param callback Callback to invoke.
   * @returns This instance for chaining.
   */
  ready(callback: (value: any) => void): this {
    this._delegate.then(callback)
    return this
  }

  /**
   * Sets position.
   * @param position Geographic position.
   * @returns This instance for chaining.
   */
  setPosition(position: PositionLike): this {
    const location = Parse.parsePosition(position)
    this._delegate.then((tileset: C.Cesium3DTileset) => {
      let modelMatrix = Cesium.Transforms.eastNorthUpToFixedFrame(
        Cesium.Cartesian3.fromDegrees(location.lng, location.lat, location.alt)
      )
      let rotation = Cesium.Matrix4.fromRotationTranslation(
        Cesium.Matrix3.fromHeadingPitchRoll(
          new Cesium.HeadingPitchRoll(
            Cesium.Math.toRadians(location.heading),
            Cesium.Math.toRadians(location.pitch),
            Cesium.Math.toRadians(location.roll)
          )
        )
      )
      Cesium.Matrix4.multiply(modelMatrix, rotation, modelMatrix)
      tileset.root.transform = modelMatrix
    })
    return this
  }

  /**
   * Configures heading pitch roll for Tileset.
   * @param heading Heading.
   * @param pitch Pitch.
   * @param roll Roll.
   * @returns This instance for chaining.
   */
  setHeadingPitchRoll(heading: number, pitch: number, roll: number): this {
    this._delegate.then((tileset: C.Cesium3DTileset) => {
      let modelMatrix = tileset.root.transform
      let rotation = Cesium.Matrix4.fromRotationTranslation(
        Cesium.Matrix3.fromHeadingPitchRoll(
          new Cesium.HeadingPitchRoll(
            Cesium.Math.toRadians(heading || 0),
            Cesium.Math.toRadians(pitch || 0),
            Cesium.Math.toRadians(roll || 0)
          )
        )
      )
      Cesium.Matrix4.multiply(modelMatrix, rotation, modelMatrix)
      tileset.root.transform = modelMatrix
    })
    return this
  }

  /**
   * Configures the text and appearance of the attached label.
   * @param text Text displayed by the label.
   * @param textStyle Label graphics options.
   * @returns This instance for chaining.
   */
  setLabel(text: string, textStyle?: Record<string, any>): this {
    console.warn('not support this function')
    return this
  }

  /**
   * Clamps To Ground.
   * @returns This instance for chaining.
   */
  clampToGround(): this {
    this._delegate.then((tileset: C.Cesium3DTileset) => {
      let center = Cesium.Cartographic.fromCartesian(
        tileset.boundingSphere.center
      )
      let surface = Cesium.Cartesian3.fromRadians(
        center.longitude,
        center.latitude,
        center.height
      )
      let offset = Cesium.Cartesian3.fromRadians(
        center.longitude,
        center.latitude,
        0
      )
      let translation = Cesium.Cartesian3.subtract(
        offset,
        surface,
        new Cesium.Cartesian3()
      )
      tileset.modelMatrix = Cesium.Matrix4.fromTranslation(translation)
    })
    return this
  }

  /**
   * Sets height.
   * @param height Height.
   * @param isAbsolute Is absolute.
   * @returns This instance for chaining.
   */
  setHeight(height: number, isAbsolute: boolean = false): this {
    this._delegate.then((tileset: C.Cesium3DTileset) => {
      let center = Cesium.Cartographic.fromCartesian(
        tileset.boundingSphere.center
      )
      let surface = Cesium.Cartesian3.fromRadians(
        center.longitude,
        center.latitude,
        center.height
      )
      let offset = Cesium.Cartesian3.fromRadians(
        center.longitude,
        center.latitude,
        isAbsolute ? height : center.height + height
      )
      let translation = Cesium.Cartesian3.subtract(
        offset,
        surface,
        new Cesium.Cartesian3()
      )
      tileset.modelMatrix = Cesium.Matrix4.fromTranslation(translation)
    })
    return this
  }

  /**
   * Sets scale.
   * @param scale Scale.
   * @returns This instance for chaining.
   */
  setScale(scale: number): this {
    this._delegate.then((tileset: C.Cesium3DTileset) => {
      let modelMatrix = tileset.root.transform
      if (scale > 0 && scale !== 1) {
        Cesium.Matrix4.multiplyByUniformScale(modelMatrix, scale, modelMatrix)
      }
      tileset.root.transform = modelMatrix
    })
    return this
  }

  /**
   * Sets feature property.
   * @param properties Properties.
   * @returns This instance for chaining.
   */
  setProperties(properties: any): this {
    this._properties = properties
    this._bindVisibleEvent()
    return this
  }

  /**
   * Configures split direction for Tileset.
   * @param splitDirection Split direction.
   * @returns This instance for chaining.
   */
  setSplitDirection(splitDirection: C.SplitDirection): this {
    this._delegate.then((tileset: C.Cesium3DTileset) => {
      tileset.splitDirection = splitDirection
    })
    return this
  }

  /**
   * Configures custom shader for Tileset.
   * @param customShader Custom shader.
   * @returns This instance for chaining.
   */
  setCustomShader(customShader: C.CustomShader): this {
    this._delegate.then((tileset: C.Cesium3DTileset) => {
      tileset.customShader = customShader
    })
    return this
  }

  /**
   * Applies rendering options to the current graphics.
   * @param style Rendering options.
   * @returns This instance for chaining.
   */
  setStyle(style: Record<string, any>): this {
    if (style && style instanceof Cesium.Cesium3DTileStyle) {
      this._style = style
      this._delegate.then((tileset: C.Cesium3DTileset) => {
        tileset.style = style
      })
    }
    return this
  }

  /**
   * Registers a listener for the requested event type.
   * @param type Registered type identifier.
   * @param callback Callback to invoke.
   * @param context Receiver used when invoking the callback.
   * @returns This instance for chaining.
   */
  on(type: EventKey, callback: EventCallback, context?: unknown): this {
    this._overlayEvent.on(type, callback, context || this)
    this._tilesetEvent.on(type, callback, context || this)
    return this
  }

  /**
   * Unsubscribes a listener using its original callback and context.
   * @param type Registered type identifier.
   * @param callback Callback to invoke.
   * @param context Receiver used when invoking the callback.
   * @returns This instance for chaining.
   */
  off(type: EventKey, callback: EventCallback, context?: unknown): this {
    this._overlayEvent.off(type, callback, context || this)
    this._tilesetEvent.off(type, callback, context || this)
    return this
  }
}

Overlay.registerType('tileset')

export default Tileset
