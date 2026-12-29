/**
 * @Author : Caven Chen
 */

import type Overlay from '../../overlay/Overlay'
import { Cesium } from '../../../libs'
import Edit from './Edit'
import TailedAttackArrowGraphics from '../graphics/TailedAttackArrowGraphics'

/** Handles control point changes to edit tailed attack arrow. */
class EditTailedAttackArrow extends Edit {
  /** Graphics used by EditTailedAttackArrow. */
  _graphics: TailedAttackArrowGraphics

  /**
   * Initializes EditTailedAttackArrow.
   * @param overlay Overlay instance.
   */
  constructor(overlay: Overlay) {
    super(overlay)
    this._graphics = new TailedAttackArrowGraphics()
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

export default EditTailedAttackArrow
