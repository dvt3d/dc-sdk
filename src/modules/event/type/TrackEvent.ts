/**
 * @Author : Caven Chen
 */

import { TrackEventType } from '../EventType'
import Event from '../Event'

/** Routes track event callbacks to their listeners. */
class TrackEvent extends Event {
  /**
   * Initializes TrackEvent.
   */
  constructor() {
    super(TrackEventType)
    this._registerEvent()
  }
}

export default TrackEvent
