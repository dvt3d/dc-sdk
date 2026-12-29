/**
 * @Author : Caven Chen
 */

import { LayerEventType } from '../EventType'
import Event from '../Event'

/** Routes layer event callbacks to their listeners. */
class LayerEvent extends Event {
  /**
   * Initializes LayerEvent.
   */
  constructor() {
    super(LayerEventType)
    this._registerEvent()
  }
}

export default LayerEvent
