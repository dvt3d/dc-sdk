/**
 * @Author : Caven Chen
 */

import type Overlay from '../../overlay/Overlay'
import type * as C from 'cesium'
import { Cesium } from '../../../libs'
import Edit from './Edit'
import { Transform } from '../../transform'

/** Handles control point changes to edit billboard. */
class EditBillboard extends Edit {
  /** Current location of the object. */
  _position: any

  /**
   * Initializes EditBillboard.
   * @param overlay Overlay instance.
   */
  constructor(overlay: Overlay) {
    super(overlay)
    this._position = undefined
  }

  /**
   * Prepares the renderable geometry and appearance before the overlay enters its layer.
   */
  _mountedHook(): void {
    this.editTool.tooltipMess = '右击结束编辑'
    this._position = this._delegate.position.getValue(Cesium.JulianDate.now())
    this._delegate.position = new Cesium.CallbackProperty(() => {
      return this._position
    }, false)
    this._layer.entities.add(this._delegate)
  }

  /**
   * Cleans up the active session when it stops.
   */
  _stoppedHook(): void {
    this._overlay.position = Transform.transformCartesianToWGS84(this._position)
    this._overlay.show = true
    this._options.onEditStop && this._options.onEditStop(this._overlay)
  }

  /**
   * Refreshes the preview as the active control point moves.
   * @param anchor Anchor position and editing metadata.
   */
  _onAnchorMoving({
    pickedAnchor,
    position,
  }: {
    pickedAnchor: any
    position: C.Cartesian3
  }): void {
    this._position = position
  }
}

export default EditBillboard
