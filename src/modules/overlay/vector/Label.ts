/**
 * @Author : Caven Chen
 */

import type Position from '../../position/Position'
import type * as C from 'cesium'
import type { PositionLike } from '../../../types'
import { Cesium } from '../../../libs'
import Overlay from '../Overlay'
import State from '../../state/State'
import Parse from '../../parse/Parse'
import { Util } from '../../utils'
import { Transform } from '../../transform'

/** Renders a label overlay on a map layer. */
class Label extends Overlay<import('cesium').Entity> {
  /** Parsed WGS84 coordinates and orientation. */
  _position: Position

  /** Text used by Label. */
  _text: string

  /**
   * Initializes Label with its Cesium Entity instance.
   * @param position Geographic position.
   * @param text Text displayed by the label.
   */
  constructor(position: PositionLike, text: string) {
    super()
    this._delegate = new Cesium.Entity({ label: {} })
    this._position = Parse.parsePosition(position)
    this._text = text
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this label.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('label')
  }

  /**
   * Updates the geographic position for this label.
   * @param position Geographic position.
   */
  set position(position: PositionLike) {
    this._position = Parse.parsePosition(position)
    this._delegate.position = Transform.transformWGS84ToCartesian(
      this._position
    )
  }

  /**
   * Returns the geographic position for this label.
   * @returns Geographic position.
   */
  get position(): Position {
    return this._position
  }

  /**
   * Updates the text for this label.
   * @param text Text displayed by the label.
   */
  set text(text: string) {
    this._text = text
    this._delegate.label.text = this._text
  }

  /**
   * Returns the text for this label.
   * @returns Text.
   */
  get text(): string {
    return this._text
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
    this.text = this._text
  }

  /**
   * Configures the text and appearance of the attached label.
   * @param text Text displayed by the label.
   * @param textStyle Label graphics options.
   * @returns This instance for chaining.
   */
  setLabel(text: string, textStyle?: Record<string, any>): this {
    return this
  }

  /**
   * Applies rendering options to the current graphics.
   * @param style Rendering options.
   * @returns This instance for chaining.
   */
  setStyle(
    style: import('cesium').LabelGraphics.ConstructorOptions &
      Record<string, unknown>
  ): this {
    if (!style || Object.keys(style).length === 0) {
      return this
    }
    delete style['text']
    Util.merge(this._style, style)
    Util.merge(this._delegate.label, style)
    return this
  }

  /**
   * Creates an overlay from the supplied Cesium entity.
   * @param entity Source Cesium entity.
   * @returns The new Label instance.
   */
  static fromEntity(entity: C.Entity) {
    let now = Cesium.JulianDate.now()
    let position = Transform.transformCartesianToWGS84(
      entity.position?.getValue(now)
    )
    let label = undefined
    if (entity.billboard) {
      label = new Label(position, entity.name || '')
      label.attr = {
        ...entity?.properties?.getValue(now),
      }
    }
    return label
  }
}

Overlay.registerType('label')

export default Label
