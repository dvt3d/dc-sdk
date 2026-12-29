/**
 * @Author : Caven Chen
 */

import type Position from '../../position/Position'
import type * as C from 'cesium'
import type { PositionLike } from '../../../types'
import { Cesium } from '../../../libs'
import Overlay from '../Overlay'
import Parse from '../../parse/Parse'
import State from '../../state/State'
import { Transform } from '../../transform'
import { Util } from '../../utils'

/** Renders a model overlay on a map layer. */
class Model extends Overlay<import('cesium').Entity> {
  /** Parsed WGS84 coordinates and orientation. */
  _position: Position

  /** URL of the glTF or GLB model. */
  _modelUrl: string

  /** Rotate amount used by Model. */
  _rotateAmount: number

  /**
   * Initializes Model with its Cesium Entity instance.
   * @param position Geographic position.
   * @param modelUrl Model url.
   */
  constructor(position: PositionLike, modelUrl: string) {
    super()
    this._delegate = new Cesium.Entity({ model: {} })
    this._position = Parse.parsePosition(position)
    this._modelUrl = modelUrl
    this._rotateAmount = 0
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this model.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('model')
  }

  /**
   * Updates the geographic position for this model.
   * @param position Geographic position.
   */
  set position(position: PositionLike) {
    this._position = Parse.parsePosition(position)
    this._delegate.position = Transform.transformWGS84ToCartesian(
      this._position
    )
    if (this._rotateAmount === 0) {
      this._delegate.orientation = Cesium.Transforms.headingPitchRollQuaternion(
        Transform.transformWGS84ToCartesian(this._position),
        new Cesium.HeadingPitchRoll(
          Cesium.Math.toRadians(this._position.heading),
          Cesium.Math.toRadians(this._position.pitch),
          Cesium.Math.toRadians(this._position.roll)
        )
      )
    }
  }

  /**
   * Returns the geographic position for this model.
   * @returns Geographic position.
   */
  get position(): Position {
    return this._position
  }

  /**
   * Updates the model url for this model.
   * @param modelUrl Model url.
   */
  set modelUrl(modelUrl: string) {
    this._modelUrl = modelUrl
    this._delegate.model.uri = this._modelUrl
  }

  /**
   * Returns the model url for this model.
   * @returns Model url.
   */
  get modelUrl(): string {
    return this._modelUrl
  }

  /**
   * Updates the rotate amount for this model.
   * @param amount Amount.
   */
  set rotateAmount(amount: number) {
    this._rotateAmount = +amount
    this._delegate.orientation = new Cesium.CallbackProperty(() => {
      this._position.heading += this._rotateAmount
      if (this._position.heading >= 360 || this._position.heading <= -360) {
        this._position.heading = 0
      }
      return Cesium.Transforms.headingPitchRollQuaternion(
        Transform.transformWGS84ToCartesian(this._position),
        new Cesium.HeadingPitchRoll(
          Cesium.Math.toRadians(this._position.heading),
          Cesium.Math.toRadians(this._position.pitch),
          Cesium.Math.toRadians(this._position.roll)
        )
      )
    }, false)
  }

  /**
   * Returns the rotate amount for this model.
   * @returns Rotate amount.
   */
  get rotateAmount(): number {
    return this._rotateAmount
  }

  /**
   * Prepares the renderable geometry and appearance before the overlay enters its layer.
   */
  _mountedHook(): void {
    /**
     * set the location
     */
    this.position = this._position
    /**
     *  initialize the Overlay parameter
     */
    this.modelUrl = this._modelUrl
  }

  /**
   * Applies rendering options to the current graphics.
   * @param style Rendering options.
   * @returns This instance for chaining.
   */
  setStyle(style: Record<string, any>): this {
    if (!style || Object.keys(style).length === 0) {
      return this
    }
    delete style['uri']
    Util.merge(this._style, style)
    Util.merge(this._delegate.model, style)
    return this
  }

  /**
   * Creates an overlay from the supplied Cesium entity.
   * @param entity Source Cesium entity.
   * @param modelUrl Model url.
   * @returns The new Model instance.
   */
  static fromEntity(entity: C.Entity, modelUrl: string) {
    let now = Cesium.JulianDate.now()
    let position = Transform.transformCartesianToWGS84(
      entity.position?.getValue(now)
    )
    let model = new Model(position, modelUrl)
    model.attr = {
      ...entity.properties?.getValue(now),
    }
    return model
  }
}

Overlay.registerType('model')

export default Model
