/**
 * @Author : Caven Chen
 */

const TWO_PI = Math.PI * 2
const FITTING_COUNT = 100
const ZERO_TOLERANCE = 0.0001

/** PlotUtil manages plot util state and operations. */
class PlotUtil {
  /**
   * Provides distance for PlotUtil.
   * @param pnt1 Pnt1.
   * @param pnt2 Pnt2.
   * @returns The distance in meters.
   */
  static distance(pnt1: number[], pnt2: number[]): number {
    return Math.sqrt(
      Math.pow(pnt1[0] - pnt2[0], 2) + Math.pow(pnt1[1] - pnt2[1], 2)
    )
  }

  /**
   * Provides whole distance for PlotUtil.
   * @param points Ordered input points.
   * @returns Distance.
   */
  static wholeDistance(points: any): number {
    let distance = 0
    for (let i = 0; i < points.length - 1; i++)
      distance += this.distance(points[i], points[i + 1])
    return distance
  }

  /**
   * Retrieves base length for PlotUtil.
   * @param points Ordered input points.
   * @returns Reference length used to scale the arrow geometry.
   */
  static getBaseLength(points: any): number {
    return Math.pow(this.wholeDistance(points), 0.99)
  }

  /**
   * Provides mid for PlotUtil.
   * @param pnt1 Pnt1.
   * @param pnt2 Pnt2.
   * @returns Numeric components of the mid in input order.
   */
  static mid(pnt1: number[], pnt2: number[]): number[] {
    return [(pnt1[0] + pnt2[0]) / 2, (pnt1[1] + pnt2[1]) / 2]
  }

  /**
   * Retrieves circle center of three points for PlotUtil.
   * @param pnt1 Pnt1.
   * @param pnt2 Pnt2.
   * @param pnt3 Pnt3.
   * @returns Numeric components of the circle center of three points in input order.
   */
  static getCircleCenterOfThreePoints(
    pnt1: number[],
    pnt2: number[],
    pnt3: number[]
  ): number[] {
    let pntA = [(pnt1[0] + pnt2[0]) / 2, (pnt1[1] + pnt2[1]) / 2]
    let pntB = [pntA[0] - pnt1[1] + pnt2[1], pntA[1] + pnt1[0] - pnt2[0]]
    let pntC = [(pnt1[0] + pnt3[0]) / 2, (pnt1[1] + pnt3[1]) / 2]
    let pntD = [pntC[0] - pnt1[1] + pnt3[1], pntC[1] + pnt1[0] - pnt3[0]]
    return this.getIntersectPoint(pntA, pntB, pntC, pntD)
  }

  /**
   * Retrieves intersect point for PlotUtil.
   * @param pntA Pnt a.
   * @param pntB Pnt b.
   * @param pntC Pnt c.
   * @param pntD Pnt d.
   * @returns Numeric components of the intersect point in input order.
   */
  static getIntersectPoint(
    pntA: number[],
    pntB: number[],
    pntC: number[],
    pntD: number[]
  ): number[] {
    let x, y, f, e
    if (pntA[1] === pntB[1]) {
      f = (pntD[0] - pntC[0]) / (pntD[1] - pntC[1])
      x = f * (pntA[1] - pntC[1]) + pntC[0]
      y = pntA[1]
      return [x, y]
    }
    if (pntC[1] === pntD[1]) {
      e = (pntB[0] - pntA[0]) / (pntB[1] - pntA[1])
      x = e * (pntC[1] - pntA[1]) + pntA[0]
      y = pntC[1]
      return [x, y]
    }
    e = (pntB[0] - pntA[0]) / (pntB[1] - pntA[1])
    f = (pntD[0] - pntC[0]) / (pntD[1] - pntC[1])
    y = (e * pntA[1] - pntA[0] - f * pntC[1] + pntC[0]) / (e - f)
    x = e * y - e * pntA[1] + pntA[0]
    return [x, y]
  }

  /**
   * Retrieves azimuth for PlotUtil.
   * @param startPnt Start pnt.
   * @param endPnt End pnt.
   * @returns Azimuth.
   */
  static getAzimuth(startPnt: number[], endPnt: number[]): number {
    let azimuth = 0
    let angle = Math.asin(
      Math.abs(endPnt[1] - startPnt[1]) / this.distance(startPnt, endPnt)
    )
    if (endPnt[1] >= startPnt[1] && endPnt[0] >= startPnt[0])
      azimuth = angle + Math.PI
    else if (endPnt[1] >= startPnt[1] && endPnt[0] < startPnt[0])
      azimuth = TWO_PI - angle
    else if (endPnt[1] < startPnt[1] && endPnt[0] < startPnt[0]) azimuth = angle
    else if (endPnt[1] < startPnt[1] && endPnt[0] >= startPnt[0])
      azimuth = Math.PI - angle
    return azimuth
  }

  /**
   * Retrieves angle of three points for PlotUtil.
   * @param pntA Pnt a.
   * @param pntB Pnt b.
   * @param pntC Pnt c.
   * @returns The angle at the middle vertex in radians.
   */
  static getAngleOfThreePoints(
    pntA: number[],
    pntB: number[],
    pntC: number[]
  ): number {
    let angle = this.getAzimuth(pntB, pntA) - this.getAzimuth(pntB, pntC)
    return angle < 0 ? angle + TWO_PI : angle
  }

  /**
   * Checks for clock wise for PlotUtil.
   * @param pnt1 Pnt1.
   * @param pnt2 Pnt2.
   * @param pnt3 Pnt3.
   * @returns Whether the condition is satisfied.
   */
  static isClockWise(pnt1: number[], pnt2: number[], pnt3: number[]): boolean {
    return (
      (pnt3[1] - pnt1[1]) * (pnt2[0] - pnt1[0]) >
      (pnt2[1] - pnt1[1]) * (pnt3[0] - pnt1[0])
    )
  }

  /**
   * Retrieves point on line for PlotUtil.
   * @param t T.
   * @param startPnt Start pnt.
   * @param endPnt End pnt.
   * @returns Numeric components of the point on line in input order.
   */
  static getPointOnLine(
    t: number,
    startPnt: number[],
    endPnt: number[]
  ): number[] {
    let x = startPnt[0] + t * (endPnt[0] - startPnt[0])
    let y = startPnt[1] + t * (endPnt[1] - startPnt[1])
    return [x, y]
  }

  /**
   * Retrieves cubic value for PlotUtil.
   * @param t T.
   * @param startPnt Start pnt.
   * @param cPnt1 C pnt1.
   * @param cPnt2 C pnt2.
   * @param endPnt End pnt.
   * @returns Numeric components of the cubic value in input order.
   */
  static getCubicValue(
    t: number,
    startPnt: number[],
    cPnt1: number[],
    cPnt2: number[],
    endPnt: number[]
  ): number[] {
    t = Math.max(Math.min(t, 1), 0)
    let tp = 1 - t
    let t2 = t * t
    let t3 = t2 * t
    let tp2 = tp * tp
    let tp3 = tp2 * tp
    let x =
      tp3 * startPnt[0] +
      3 * tp2 * t * cPnt1[0] +
      3 * tp * t2 * cPnt2[0] +
      t3 * endPnt[0]
    let y =
      tp3 * startPnt[1] +
      3 * tp2 * t * cPnt1[1] +
      3 * tp * t2 * cPnt2[1] +
      t3 * endPnt[1]
    return [x, y]
  }

  /**
   * Retrieves third point for PlotUtil.
   * @param startPnt Start pnt.
   * @param endPnt End pnt.
   * @param angle Rotation angle.
   * @param distance Distance.
   * @param clockWise Clock wise.
   * @returns Numeric components of the third point in input order.
   */
  static getThirdPoint(
    startPnt: number[],
    endPnt: number[],
    angle: number,
    distance: number,
    clockWise: boolean
  ): number[] {
    let azimuth = this.getAzimuth(startPnt, endPnt)
    let alpha = clockWise ? azimuth + angle : azimuth - angle
    let dx = distance * Math.cos(alpha)
    let dy = distance * Math.sin(alpha)
    return [endPnt[0] + dx, endPnt[1] + dy]
  }

  /**
   * Retrieves arc points for PlotUtil.
   * @param center Geographic center.
   * @param radius Radius.
   * @param startAngle Start angle.
   * @param endAngle End angle.
   * @returns Pnts.
   */
  static getArcPoints(
    center: any,
    radius: number,
    startAngle: number,
    endAngle: number
  ) {
    let x,
      y,
      pnts = []
    let angleDiff = endAngle - startAngle
    angleDiff = angleDiff < 0 ? angleDiff + TWO_PI : angleDiff
    for (let i = 0; i <= FITTING_COUNT; i++) {
      let angle = startAngle + (angleDiff * i) / FITTING_COUNT
      x = center[0] + radius * Math.cos(angle)
      y = center[1] + radius * Math.sin(angle)
      pnts.push([x, y])
    }
    return pnts
  }

  /**
   * Retrieves bisector normals for PlotUtil.
   * @param t T.
   * @param pnt1 Pnt1.
   * @param pnt2 Pnt2.
   * @param pnt3 Pnt3.
   * @returns Ordered coordinate pairs for the bisector normals.
   */
  static getBisectorNormals(
    t: number,
    pnt1: number[],
    pnt2: number[],
    pnt3: number[]
  ) {
    let normal = this.getNormal(pnt1, pnt2, pnt3)
    let dist = Math.sqrt(normal[0] * normal[0] + normal[1] * normal[1])
    let uX = normal[0] / dist
    let uY = normal[1] / dist
    let d1 = this.distance(pnt1, pnt2)
    let d2 = this.distance(pnt2, pnt3)
    let dt, x, y, bisectorNormalLeft, bisectorNormalRight
    if (dist > ZERO_TOLERANCE) {
      if (this.isClockWise(pnt1, pnt2, pnt3)) {
        dt = t * d1
        x = pnt2[0] - dt * uY
        y = pnt2[1] + dt * uX
        bisectorNormalRight = [x, y]
        dt = t * d2
        x = pnt2[0] + dt * uY
        y = pnt2[1] - dt * uX
        bisectorNormalLeft = [x, y]
      } else {
        dt = t * d1
        x = pnt2[0] + dt * uY
        y = pnt2[1] - dt * uX
        bisectorNormalRight = [x, y]
        dt = t * d2
        x = pnt2[0] - dt * uY
        y = pnt2[1] + dt * uX
        bisectorNormalLeft = [x, y]
      }
    } else {
      x = pnt2[0] + t * (pnt1[0] - pnt2[0])
      y = pnt2[1] + t * (pnt1[1] - pnt2[1])
      bisectorNormalRight = [x, y]
      x = pnt2[0] + t * (pnt3[0] - pnt2[0])
      y = pnt2[1] + t * (pnt3[1] - pnt2[1])
      bisectorNormalLeft = [x, y]
    }
    return [bisectorNormalRight, bisectorNormalLeft]
  }

  /**
   * Retrieves normal for PlotUtil.
   * @param pnt1 Pnt1.
   * @param pnt2 Pnt2.
   * @param pnt3 Pnt3.
   * @returns Numeric components of the normal in input order.
   */
  static getNormal(pnt1: number[], pnt2: number[], pnt3: number[]): number[] {
    let dX1 = pnt1[0] - pnt2[0]
    let dY1 = pnt1[1] - pnt2[1]
    let d1 = Math.sqrt(dX1 * dX1 + dY1 * dY1)
    dX1 /= d1
    dY1 /= d1

    let dX2 = pnt3[0] - pnt2[0]
    let dY2 = pnt3[1] - pnt2[1]
    let d2 = Math.sqrt(dX2 * dX2 + dY2 * dY2)
    dX2 /= d2
    dY2 /= d2

    let uX = dX1 + dX2
    let uY = dY1 + dY2
    return [uX, uY]
  }

  /**
   * Retrieves curve points for PlotUtil.
   * @param t T.
   * @param controlPoints Control points.
   * @returns Points.
   */
  static getCurvePoints(t: number, controlPoints: number[][]) {
    let leftControl = this.getLeftMostControlPoint(t, controlPoints)
    let normals = [leftControl]
    let pnt1, pnt2, pnt3, normalPoints
    for (let i = 0; i < controlPoints.length - 2; i++) {
      pnt1 = controlPoints[i]
      pnt2 = controlPoints[i + 1]
      pnt3 = controlPoints[i + 2]
      normalPoints = this.getBisectorNormals(t, pnt1, pnt2, pnt3)
      normals = normals.concat(normalPoints)
    }
    let rightControl = this.getRightMostControlPoint(t, controlPoints)
    normals.push(rightControl)
    let points = []
    for (let i = 0; i < controlPoints.length - 1; i++) {
      pnt1 = controlPoints[i]
      pnt2 = controlPoints[i + 1]
      points.push(pnt1)
      for (let t = 0; t < FITTING_COUNT; t++) {
        let pnt = this.getCubicValue(
          t / FITTING_COUNT,
          pnt1,
          normals[i * 2],
          normals[i * 2 + 1],
          pnt2
        )
        points.push(pnt)
      }
      points.push(pnt2)
    }
    return points
  }

  /**
   * Retrieves left most control point for PlotUtil.
   * @param t T.
   * @param controlPoints Control points.
   * @returns Numeric components of the left most control point in input order.
   */
  static getLeftMostControlPoint(
    t: number,
    controlPoints: number[][]
  ): number[] {
    let pnt1 = controlPoints[0]
    let pnt2 = controlPoints[1]
    let pnt3 = controlPoints[2]
    let pnts = this.getBisectorNormals(0, pnt1, pnt2, pnt3)
    let normalRight = pnts[0]
    let normal = this.getNormal(pnt1, pnt2, pnt3)
    let dist = Math.sqrt(normal[0] * normal[0] + normal[1] * normal[1])
    let controlX, controlY
    if (dist > ZERO_TOLERANCE) {
      let mid = this.mid(pnt1, pnt2)
      let pX = pnt1[0] - mid[0]
      let pY = pnt1[1] - mid[1]
      let d1 = this.distance(pnt1, pnt2)
      // normal at midpoint
      let n = 2.0 / d1
      let nX = -n * pY
      let nY = n * pX
      // upper triangle of symmetric transform matrix
      let a11 = nX * nX - nY * nY
      let a12 = 2 * nX * nY
      let a22 = nY * nY - nX * nX
      let dX = normalRight[0] - mid[0]
      let dY = normalRight[1] - mid[1]
      // coordinates of reflected vector
      controlX = mid[0] + a11 * dX + a12 * dY
      controlY = mid[1] + a12 * dX + a22 * dY
    } else {
      controlX = pnt1[0] + t * (pnt2[0] - pnt1[0])
      controlY = pnt1[1] + t * (pnt2[1] - pnt1[1])
    }
    return [controlX, controlY]
  }

  /**
   * Retrieves right most control point for PlotUtil.
   * @param t T.
   * @param controlPoints Control points.
   * @returns Numeric components of the right most control point in input order.
   */
  static getRightMostControlPoint(
    t: number,
    controlPoints: number[][]
  ): number[] {
    let count = controlPoints.length
    let pnt1 = controlPoints[count - 3]
    let pnt2 = controlPoints[count - 2]
    let pnt3 = controlPoints[count - 1]
    let pnts = this.getBisectorNormals(0, pnt1, pnt2, pnt3)
    let normalLeft = pnts[1]
    let normal = this.getNormal(pnt1, pnt2, pnt3)
    let dist = Math.sqrt(normal[0] * normal[0] + normal[1] * normal[1])
    let controlX, controlY
    if (dist > ZERO_TOLERANCE) {
      let mid = this.mid(pnt2, pnt3)
      let pX = pnt3[0] - mid[0]
      let pY = pnt3[1] - mid[1]

      let d1 = this.distance(pnt2, pnt3)
      // normal at midpoint
      let n = 2.0 / d1
      let nX = -n * pY
      let nY = n * pX

      // upper triangle of symmetric transform matrix
      let a11 = nX * nX - nY * nY
      let a12 = 2 * nX * nY
      let a22 = nY * nY - nX * nX

      let dX = normalLeft[0] - mid[0]
      let dY = normalLeft[1] - mid[1]

      // coordinates of reflected vector
      controlX = mid[0] + a11 * dX + a12 * dY
      controlY = mid[1] + a12 * dX + a22 * dY
    } else {
      controlX = pnt3[0] + t * (pnt2[0] - pnt3[0])
      controlY = pnt3[1] + t * (pnt2[1] - pnt3[1])
    }
    return [controlX, controlY]
  }

  /**
   * Retrieves bezier points for PlotUtil.
   * @param points Ordered input points.
   * @returns Samples along the Bézier curve.
   */
  static getBezierPoints(points: any) {
    if (points.length <= 2) return points
    let bezierPoints = []
    let n = points.length - 1
    for (let t = 0; t <= 1; t += 0.01) {
      let x = 0
      let y = 0
      for (let index = 0; index <= n; index++) {
        let factor = this.getBinomialFactor(n, index)
        let a = Math.pow(t, index)
        let b = Math.pow(1 - t, n - index)
        x += factor * a * b * points[index][0]
        y += factor * a * b * points[index][1]
      }
      bezierPoints.push([x, y])
    }
    bezierPoints.push(points[n])
    return bezierPoints
  }

  /**
   * Retrieves binomial factor for PlotUtil.
   * @param n N.
   * @param index Index.
   * @returns Binomial coefficient for the requested degree and index.
   */
  static getBinomialFactor(n: number, index: number): number {
    return (
      this.getFactorial(n) /
      (this.getFactorial(index) * this.getFactorial(n - index))
    )
  }

  /**
   * Retrieves factorial for PlotUtil.
   * @param n N.
   * @returns The product of integers from one through the input.
   */
  static getFactorial(n: number): number {
    if (n <= 1) return 1
    if (n === 2) return 2
    if (n === 3) return 6
    if (n === 4) return 24
    if (n === 5) return 120
    let result = 1
    for (let i = 1; i <= n; i++) result *= i
    return result
  }

  /**
   * Retrieves qbspline points for PlotUtil.
   * @param points Ordered input points.
   * @returns Sampled positions along the quadratic B-spline.
   */
  static getQBSplinePoints(points: any) {
    if (points.length <= 2) return points
    let n = 2
    let bSplinePoints = []
    let m = points.length - n - 1
    bSplinePoints.push(points[0])
    for (let i = 0; i <= m; i++) {
      for (let t = 0; t <= 1; t += 0.05) {
        let x = 0
        let y = 0
        for (let k = 0; k <= n; k++) {
          let factor = this.getQuadricBSplineFactor(k, t)
          x += factor * points[i + k][0]
          y += factor * points[i + k][1]
        }
        bSplinePoints.push([x, y])
      }
    }
    bSplinePoints.push(points[points.length - 1])
    return bSplinePoints
  }

  /**
   * Retrieves quadric bspline factor for PlotUtil.
   * @param k K.
   * @param t T.
   * @returns The quadratic B-spline weight for the requested basis index.
   */
  static getQuadricBSplineFactor(k: any, t: number): number {
    if (k === 0) return Math.pow(t - 1, 2) / 2
    if (k === 1) return (-2 * Math.pow(t, 2) + 2 * t + 1) / 2
    if (k === 2) return Math.pow(t, 2) / 2
    return 0
  }
}

export default PlotUtil
