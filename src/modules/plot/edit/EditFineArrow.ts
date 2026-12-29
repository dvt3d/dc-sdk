/**
 * @Author : Caven Chen
 */

import type Overlay from '../../overlay/Overlay'
import { Cesium } from '../../../libs'
import Edit from './Edit'
import FineArrowGraphics from '../graphics/FineArrowGraphics'

/** Handles control point changes to edit fine arrow. */
class EditFineArrow extends Edit {
  /** Graphics used by EditFineArrow. */
  _graphics: FineArrowGraphics

  /**
   * Initializes EditFineArrow.
   * @param overlay Overlay instance.
   */
  constructor(overlay: Overlay) {
    super(overlay)
    this._graphics = new FineArrowGraphics()
  }

  /**
   * Prepares the renderable geometry and appearance before the overlay enters its layer.
   */
  _mountedHook(): void {
    this._delegate.polygon.hierarchy = new Cesium.CallbackProperty(() => {
      if (this._positions.length > 1) {
        this._graphics.positions = this._positions
        return this._graphics.hierarchy
      } else {
        return null
      }
    }, false)
    this._layer.entities.add(this._delegate)
  }
}

export default EditFineArrow
