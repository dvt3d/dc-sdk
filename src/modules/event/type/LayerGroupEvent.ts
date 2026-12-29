/**
 * @Author : Caven Chen
 */

import { LayerGroupEventType } from '../EventType'
import Event from '../Event'

/** Routes layer group event callbacks to their listeners. */
class LayerGroupEvent extends Event {
  /**
   * Initializes LayerGroupEvent.
   */
  constructor() {
    super(LayerGroupEventType)
    this._registerEvent()
  }
}

export default LayerGroupEvent
