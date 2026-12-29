/**
 * @Author : Caven Chen
 */

import { PathEventType } from '../EventType'
import Event from '../Event'

/** Routes path event callbacks to their listeners. */
class PathEvent extends Event {
  /**
   * Initializes PathEvent.
   */
  constructor() {
    super(PathEventType)
    this._registerEvent()
  }
}

export default PathEvent
