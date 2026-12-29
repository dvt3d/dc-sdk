/**
 * @Author : Caven Chen
 */

import type Viewer from '../viewer/Viewer'
import BlackAndWhite from './type/BlackAndWhite'
import Bloom from './type/Bloom'
import Brightness from './type/Brightness'
import DepthOfField from './type/DepthOfField'
import LensFlare from './type/LensFlare'
import NightVision from './type/NightVision'
import Silhouette from './type/Silhouette'
import SkyLine from './type/SkyLine'

/** Effect manages effect state and operations. */
class Effect {
  /** Black and white used by Effect. */
  _blackAndWhite: BlackAndWhite

  /** Bloom used by Effect. */
  _bloom: Bloom

  /** Brightness used by Effect. */
  _brightness: Brightness

  /** Depth of field used by Effect. */
  _depthOfField: DepthOfField

  /** Lens flare used by Effect. */
  _lensFlare: LensFlare

  /** Night used by Effect. */
  _night: NightVision

  /** Silhouette used by Effect. */
  _silhouette: Silhouette

  /** Sky line used by Effect. */
  _skyLine: SkyLine

  /**
   * Initializes Effect.
   * @param viewer Owning viewer.
   */
  constructor(viewer: Viewer) {
    if (!viewer) {
      throw Error('missing viewer param')
    }
    this._blackAndWhite = new BlackAndWhite(viewer)
    this._bloom = new Bloom(viewer)
    this._brightness = new Brightness(viewer)
    this._depthOfField = new DepthOfField(viewer)
    this._lensFlare = new LensFlare(viewer)
    this._night = new NightVision(viewer)
    this._silhouette = new Silhouette(viewer)
    this._skyLine = new SkyLine(viewer)
  }

  /**
   * Returns the black and white for this effect.
   * @returns Black and white.
   */
  get blackAndWhite(): BlackAndWhite {
    return this._blackAndWhite
  }

  /**
   * Returns the bloom for this effect.
   * @returns Bloom.
   */
  get bloom(): Bloom {
    return this._bloom
  }

  /**
   * Returns the brightness for this effect.
   * @returns Brightness.
   */
  get brightness(): Brightness {
    return this._brightness
  }

  /**
   * Returns the depth of field for this effect.
   * @returns Depth of field.
   */
  get depthOfField(): DepthOfField {
    return this._depthOfField
  }

  /**
   * Returns the lens flare for this effect.
   * @returns Lens flare.
   */
  get lensFlare(): LensFlare {
    return this._lensFlare
  }

  /**
   * Returns the night for this effect.
   * @returns Night.
   */
  get night(): NightVision {
    return this._night
  }

  /**
   * Returns the silhouette for this effect.
   * @returns Silhouette.
   */
  get silhouette(): Silhouette {
    return this._silhouette
  }

  /**
   * Returns the sky line for this effect.
   * @returns Sky line.
   */
  get skyLine(): SkyLine {
    return this._skyLine
  }
}

export default Effect
