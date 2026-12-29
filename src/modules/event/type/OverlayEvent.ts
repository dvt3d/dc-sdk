/**
 * @Author : Caven Chen
 */

import { OverlayEventType } from '../EventType'
import Event from '../Event'

/** Routes overlay event callbacks to their listeners. */
class OverlayEvent extends Event {
  /**
   * Initializes OverlayEvent.
   */
  constructor() {
    super(OverlayEventType)
    this._registerEvent()
  }
}

export default OverlayEvent
