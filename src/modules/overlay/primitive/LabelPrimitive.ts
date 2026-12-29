/**
 * @Author : Caven Chen
 */

import type Position from '../../position/Position'
import type { PositionLike } from '../../../types'
import Overlay from '../Overlay'
import State from '../../state/State'
import Parse from '../../parse/Parse'
import { Transform } from '../../transform'
import { Util } from '../../utils'

/** Renders a label primitive overlay on a map layer. */
class LabelPrimitive extends Overlay {
  /** Parsed WGS84 coordinates and orientation. */
  _position: Position

  /** Text used by LabelPrimitive. */
  _text: string

  /**
   * Initializes LabelPrimitive.
   * @param position Geographic position.
   * @param text Text displayed by the label.
   */
  constructor(position: PositionLike, text: string) {
    super()
    this._position = Parse.parsePosition(position)
    this._text = text
    this._delegate = {
      position: undefined,
      text: undefined,
    }
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this label primitive.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('label_primitive')
  }

  /**
   * Updates the geographic position for this label primitive.
   * @param position Geographic position.
   */
  set position(position: PositionLike) {
    this._position = Parse.parsePosition(position)
    this._delegate.position = Transform.transformWGS84ToCartesian(
      this._position
    )
  }

  /**
   * Returns the geographic position for this label primitive.
   * @returns Geographic position.
   */
  get position(): Position {
    return this._position
  }

  /**
   * Updates the text for this label primitive.
   * @param text Text displayed by the label.
   */
  set text(text: string) {
    this._text = text
    this._delegate.text = this._text
  }

  /**
   * Returns the text for this label primitive.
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
  setStyle(style: Record<string, any>): this {
    if (!style || Object.keys(style).length === 0) {
      return this
    }
    delete style['position'] && delete style['text']
    Util.merge(this._style, style)
    Util.merge(this._delegate, style)
    return this
  }
}

Overlay.registerType('label_primitive')

export default LabelPrimitive
