/**
 * @Author : Caven Chen
 */

import type Overlay from '../../overlay/Overlay'
import { Cesium } from '../../../libs'
import Edit from './Edit'
import DoubleArrowGraphics from '../graphics/DoubleArrowGraphics'

/** Handles control point changes to edit double arrow. */
class EditDoubleArrow extends Edit {
  /** Graphics used by EditDoubleArrow. */
  _graphics: DoubleArrowGraphics

  /**
   * Initializes EditDoubleArrow.
   * @param overlay Overlay instance.
   */
  constructor(overlay: Overlay) {
    super(overlay)
    this._graphics = new DoubleArrowGraphics()
  }

  /**
   * Prepares the renderable geometry and appearance before the overlay enters its layer.
   */
  _mountedHook(): void {
    this._delegate.polygon.hierarchy = new Cesium.CallbackProperty(() => {
      if (this._positions.length > 2) {
        this._graphics.positions = this._positions
        return this._graphics.hierarchy
      } else {
        return null
      }
    }, false)
    this._layer.entities.add(this._delegate)
  }
}

export default EditDoubleArrow
