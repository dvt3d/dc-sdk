/**
 * @Author : Caven Chen
 */

type CurvePoint = { lng: string | number; lat: string | number }

/**
 * Samples quadratic curves between successive geographic points using the MAPV approach.
 * @param points Ordered input points.
 * @param options Configuration options.
 * @returns Curve points.
 */
export default function curve(
  points: CurvePoint[],
  options: { count?: number } = {}
) {
  options = options || {}
  let curvePoints: number[][] = []
  for (let i = 0; i < points.length - 1; i++) {
    let p = getCurveByTwoPoints(points[i], points[i + 1], options.count ?? 40)
    if (p && p.length > 0) {
      curvePoints = curvePoints.concat(p)
    }
  }
  return curvePoints
}

/**
 * Get a curvilinear coordinate set of points based on two points.
 * @param obj1 First geographic endpoint.
 * @param obj2 Second geographic endpoint.
 * @param count Count.
 * @returns Sampled coordinate pairs, or null for missing endpoints.
 */
function getCurveByTwoPoints(
  obj1: CurvePoint,
  obj2: CurvePoint,
  count: number
) {
  if (!obj1 || !obj2) {
    return null
  }
  let curveCoordinates = []
  count = count || 40
  /**
   * Evaluates Bézier basis weight 1 at the sample parameter.
   * @param x Horizontal coordinate.
   */
  let B1 = function (x: number) {
    return 1 - 2 * x + x * x
  }
  /**
   * Evaluates Bézier basis weight 2 at the sample parameter.
   * @param x Horizontal coordinate.
   */
  let B2 = (x: number) => {
    return 2 * x - 2 * x * x
  }
  /**
   * Evaluates Bézier basis weight 3 at the sample parameter.
   * @param x Horizontal coordinate.
   */
  let B3 = (x: number) => {
    return x * x
  }

  let t, h, h2, lat3, lng3, t2
  let inc = 0
  let lat1 = parseFloat(String(obj1.lat))
  let lat2 = parseFloat(String(obj2.lat))
  let lng1 = parseFloat(String(obj1.lng))
  let lng2 = parseFloat(String(obj2.lng))

  if (lng2 > lng1) {
    if (lng2 - lng1 > 180) {
      if (lng1 < 0) {
        lng1 = 180 + 180 + lng1
        lng2 = 180 + 180 + lng2
      }
    }
  }

  t2 = 0
  if (lat2 === lat1) {
    t = 0
    h = lng1 - lng2
  } else if (lng2 === lng1) {
    t = Math.PI / 2
    h = lat1 - lat2
  } else {
    t = Math.atan((lat2 - lat1) / (lng2 - lng1))
    h = (lat2 - lat1) / Math.sin(t)
  }
  if (t2 === 0) {
    t2 = t + Math.PI / 5
  }
  h2 = h / 2
  lng3 = h2 * Math.cos(t2) + lng1
  lat3 = h2 * Math.sin(t2) + lat1

  for (let i = 0; i < count + 1; i++) {
    let x = lng1 * B1(inc) + lng3 * B2(inc) + lng2 * B3(inc)
    let y = lat1 * B1(inc) + lat3 * B2(inc) + lat2 * B3(inc)
    const lng1_src = Number(obj1.lng)
    const lng2_src = Number(obj2.lng)
    curveCoordinates.push([lng1_src < 0 && lng2_src > 0 ? x - 360 : x, y])
    inc = inc + 1 / count
  }
  return curveCoordinates
}
