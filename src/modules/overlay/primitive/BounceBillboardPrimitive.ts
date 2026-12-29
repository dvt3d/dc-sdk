/**
 * @Author : Caven Chen
 */

import type { PositionLike } from '../../../types'
import { Cesium } from '../../../libs'
import Overlay from '../Overlay'
import State from '../../state/State'
import BillboardPrimitive from './BillboardPrimitive'

const DEF_STYLE = {
  maxOffsetY: 10,
  offsetAmount: 0.1,
}

/** BounceBillboardPrimitive specializes BillboardPrimitive for bounce billboard primitive. */
class BounceBillboardPrimitive extends BillboardPrimitive {
  /** Current offset used by BounceBillboardPrimitive. */
  _currentOffset: any

  /** Is up used by BounceBillboardPrimitive. */
  _isUp: boolean

  /**
   * Initializes BounceBillboardPrimitive with its Cesium Cartesian2 instance.
   * @param position Geographic position.
   * @param icon Image source.
   */
  constructor(
    position: PositionLike,
    icon: string | HTMLCanvasElement | HTMLImageElement
  ) {
    super(position, icon)
    this._currentOffset = new Cesium.Cartesian2(0, 0)
    this._isUp = true
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this bounce billboard primitive.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('bounce_billboard_primitive')
  }

  /**
   * Updates the bounce billboard primitive.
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

Overlay.registerType('bounce_billboard_primitive')

export default BounceBillboardPrimitive
