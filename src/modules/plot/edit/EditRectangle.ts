/**
 * @Author : Caven Chen
 */

import type Overlay from '../../overlay/Overlay'
import { Cesium } from '../../../libs'
import Edit from './Edit'

/** Handles control point changes to edit rectangle. */
class EditRectangle extends Edit {
  /**
   * Initializes EditRectangle.
   * @param overlay Overlay instance.
   */
  constructor(overlay: Overlay) {
    super(overlay)
    this._overlay = overlay
  }

  /**
   * Prepares the renderable geometry and appearance before the overlay enters its layer.
   */
  _mountedHook(): void {
    this._delegate.rectangle.coordinates = new Cesium.CallbackProperty(
      (time) => {
        if (this._positions.length > 1) {
          return Cesium.Rectangle.fromCartesianArray(this._positions)
        } else {
          return null
        }
      },
      false
    )
    this._layer.entities.add(this._delegate)
  }
}

export default EditRectangle
