/**
 * @Author : Caven Chen
 */

import type Viewer from '../viewer/Viewer'
import Fog from './type/Fog'
import Rain from './type/Rain'
import Snow from './type/Snow'
import Cloud from './type/Cloud'

/** Weather manages weather state and operations. */
class Weather {
  /** Fog used by Weather. */
  _fog: Fog

  /** Rain used by Weather. */
  _rain: Rain

  /** Snow used by Weather. */
  _snow: Snow

  /** Cloud used by Weather. */
  _cloud: Cloud

  /**
   * Initializes Weather.
   * @param viewer Owning viewer.
   */
  constructor(viewer: Viewer) {
    if (!viewer) {
      throw Error('missing viewer param')
    }
    this._fog = new Fog(viewer)
    this._rain = new Rain(viewer)
    this._snow = new Snow(viewer)
    this._cloud = new Cloud(viewer)
  }

  /**
   * Returns the fog for this weather.
   * @returns Fog.
   */
  get fog(): Fog {
    return this._fog
  }

  /**
   * Returns the rain for this weather.
   * @returns Rain.
   */
  get rain(): Rain {
    return this._rain
  }

  /**
   * Returns the snow for this weather.
   * @returns Snow.
   */
  get snow(): Snow {
    return this._snow
  }

  /**
   * Returns the cloud for this weather.
   * @returns Cloud.
   */
  get cloud(): Cloud {
    return this._cloud
  }
}

export default Weather
