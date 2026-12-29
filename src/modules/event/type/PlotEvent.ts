/**
 * @Author : Caven Chen
 */

import { PlotEventType } from '../EventType'
import Event from '../Event'

/** Routes plot event callbacks to their listeners. */
class PlotEvent extends Event {
  /**
   * Initializes PlotEvent.
   */
  constructor() {
    super(PlotEventType)
    this._registerEvent()
  }
}

export default PlotEvent
