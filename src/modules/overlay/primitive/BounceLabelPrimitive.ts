/**
 * @Author : Caven Chen
 */

import type { PositionLike } from '../../../types'
import { Cesium } from '../../../libs'
import Overlay from '../Overlay'
import State from '../../state/State'
import LabelPrimitive from './LabelPrimitive'

const DEF_STYLE = {
  maxOffsetY: 10,
  offsetAmount: 0.1,
}

/** BounceLabelPrimitive specializes LabelPrimitive for bounce label primitive. */
class BounceLabelPrimitive extends LabelPrimitive {
  /** Current offset used by BounceLabelPrimitive. */
  _currentOffset: any

  /** Is up used by BounceLabelPrimitive. */
  _isUp: boolean

  /**
   * Initializes BounceLabelPrimitive with its Cesium Cartesian2 instance.
   * @param position Geographic position.
   * @param text Text displayed by the label.
   */
  constructor(position: PositionLike, text: string) {
    super(position, text)
    this._currentOffset = new Cesium.Cartesian2(0, 0)
    this._isUp = true
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this bounce label primitive.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('bounce_label_primitive')
  }

  /**
   * Updates the bounce label primitive.
   * @param frameState Frame state.
   */
  update(frameState: any): void {
    if (!this._show) {
      return
    }
    let maxOffsetY = this._style?.maxOffsetY || DEF_STYLE.maxOffsetY
    let offsetAmount = this._style?.offsetAmount || DEF_STYLE.offsetAmount
    if (this._currentOffset.y >= 0) {
      this._isUp = true
    } else if (this._currentOffset.y <= -maxOffsetY) {
      this._isUp = false
    }
    this._currentOffset.y += offsetAmount * (this._isUp ? -1 : 1)
    this._delegate.pixelOffset = this._currentOffset
  }

  /**
   * Releases resources owned by this instance.
   */
  destroy(): void {
    return Cesium.destroyObject(this)
  }
}

Overlay.registerType('bounce_label_primitive')

export default BounceLabelPrimitive
