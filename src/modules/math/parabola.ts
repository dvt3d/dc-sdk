/**
 * @Author : Caven Chen
 */

/**
 * Samples a parabolic arc connecting two geographic points.
 * @param startPosition Start position.
 * @param endPosition End position.
 * @param height Peak height in meters, at least 100.
 * @param count Number of segments, at least 50.
 * @returns Longitude, latitude and height samples including the destination.
 */
export default function parabola(
  startPosition: import('../../types').PositionOptions,
  endPosition: import('../../types').PositionOptions,
  height: number = 0,
  count: number = 50
) {
  // Use the larger horizontal span L to sample y = h - 4hx²/L².
  const result: number[][] = []
  const peak = Math.max(height, 100)
  const steps = Math.max(Math.ceil(count), 50)
  const deltaLng = endPosition.lng - startPosition.lng
  const deltaLat = endPosition.lat - startPosition.lat
  // Parameterize by time so coincident endpoints still produce finite samples.
  for (let i = 0; i < steps; i++) {
    const t = i / steps
    result.push([
      startPosition.lng + deltaLng * t,
      startPosition.lat + deltaLat * t,
      4 * peak * t * (1 - t),
    ])
  }
  result.push([endPosition.lng, endPosition.lat, endPosition.alt || 0])
  return result
}
