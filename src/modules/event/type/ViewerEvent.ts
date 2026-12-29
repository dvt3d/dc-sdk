/**
 * @Author : Caven Chen
 */

import { ViewerEventType } from '../EventType'
import Event from '../Event'

/** Routes viewer event callbacks to their listeners. */
class ViewerEvent extends Event {
  /**
   * Initializes ViewerEvent.
   */
  constructor() {
    super(ViewerEventType)
    this._registerEvent()
  }
}

export default ViewerEvent
