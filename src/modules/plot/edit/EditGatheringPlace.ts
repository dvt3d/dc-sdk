/**
 * @Author : Caven Chen
 */

import type Overlay from '../../overlay/Overlay'
import { Cesium } from '../../../libs'
import Edit from './Edit'
import GatheringPlaceGraphics from '../graphics/GatheringPlaceGraphics'

/** Handles control point changes to edit gathering place. */
class EditGatheringPlace extends Edit {
  /** Graphics used by EditGatheringPlace. */
  _graphics: GatheringPlaceGraphics

  /**
   * Initializes EditGatheringPlace.
   * @param overlay Overlay instance.
   */
  constructor(overlay: Overlay) {
    super(overlay)
    this._graphics = new GatheringPlaceGraphics()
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

export default EditGatheringPlace
