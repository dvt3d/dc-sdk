/**
 * @Author : Caven Chen
 */
import type { PositionOptions } from '../../types'

/**
 * Finds the minimum and maximum coordinates along each axis.
 * @param positions Ordered vertex positions.
 * @param expand Nonnegative fraction of each span to add on both sides.
 * @returns West, south, east and north limits after expansion.
 */
export default function bounds(
  positions: (PositionOptions | { x: number; y: number })[] = [],
  expand: number = 0
) {
  let minLng = 180
  let minLat = 90
  let maxLng = -180
  let maxLat = -90
  positions.forEach((item) => {
    minLng = Math.min(minLng, 'lng' in item ? item.lng : item.x)
    minLat = Math.min(minLat, 'lat' in item ? item.lat : item.y)
    maxLng = Math.max(maxLng, 'lng' in item ? item.lng : item.x)
    maxLat = Math.max(maxLat, 'lat' in item ? item.lat : item.y)
  })

  if (expand > 0) {
    let diffLng = Math.abs(maxLng - minLng)
    let diffLat = Math.abs(maxLat - minLat)
    minLng -= diffLng * expand
    minLat -= diffLat * expand
    maxLng += diffLng * expand
    maxLat += diffLat * expand
  }
  return {
    west: minLng,
    south: minLat,
    east: maxLng,
    north: maxLat,
  }
}
