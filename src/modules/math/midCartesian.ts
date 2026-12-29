/**
 * @Author : Caven Chen
 */

import type { Cartesian3 } from 'cesium'
import { Cesium } from '../../libs'

/**
 * Finds the Cartesian midpoint between two endpoints.
 * @param start First endpoint.
 * @param end Second endpoint.
 * @returns The Cartesian midpoint in Earth-fixed coordinates.
 */
export default function midCartesian(start: Cartesian3, end: Cartesian3) {
  return Cesium.Cartesian3.midpoint(start, end, new Cesium.Cartesian3())
}
