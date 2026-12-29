/**
 * BezierCurve - Bézier curve overlay
 * @Author : zishang520
 */

import type Position from '../../position/Position'
import type * as C from 'cesium'
import type { PositionsLike } from '../../../types'
import { Cesium } from '../../../libs'
import Overlay from '../Overlay'
import Parse from '../../parse/Parse'
import State from '../../state/State'
import { Transform } from '../../transform'
import { Util } from '../../utils'

/** Renders a bezier curve overlay on a map layer. */
class BezierCurve extends Overlay<import('cesium').Entity> {
  /** Geographic positions normalized to WGS84. */
  _positions: Position[]

  /** Resolution used by BezierCurve. */
  resolution: number

  /** Curve type used by BezierCurve. */
  curveType: string

  /** Show control points used by BezierCurve. */
  showControlPoints: boolean

  /** Control point style used by BezierCurve. */
  controlPointStyle: Record<string, any>

  /** Temporary entities displayed at the control points. */
  _controlPointEntities: C.Entity[]

  /**
   * Initializes BezierCurve with its Cesium Entity instance.
   * @param positions Ordered vertex positions.
   * @param options Configuration options.
   */
  constructor(positions: PositionsLike, options: Record<string, any> = {}) {
    super()
    this._positions = Parse.parsePositions(positions)
    this._delegate = new Cesium.Entity({ polyline: {} })

    this.resolution = options.resolution || 100
    this.curveType = options.curveType || 'spline' // 'quadratic' | 'cubic' | 'auto'
    this.showControlPoints = options.showControlPoints || false
    this.controlPointStyle = options.controlPointStyle || {
      pixelSize: 8,
      color: Cesium.Color.YELLOW,
      outlineColor: Cesium.Color.BLACK,
      outlineWidth: 2,
    }

    this._controlPointEntities = []
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this bezier curve.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('bezier_curve')
  }

  /**
   * Updates the ordered vertex positions for this bezier curve.
   * @param positions Ordered vertex positions.
   */
  set positions(positions: PositionsLike) {
    this._positions = Parse.parsePositions(positions)
    this._updateCurve()
  }

  /**
   * Returns the ordered vertex positions for this bezier curve.
   * @returns Ordered vertex positions.
   */
  get positions(): Position[] {
    return this._positions
  }

  /**
   * Calculates bezier points for BezierCurve.
   * @returns Samples along the Bézier curve.
   */
  _calculateBezierPoints() {
    if (this._positions.length < 2) {
      return []
    }

    const cartesianPositions = Transform.transformWGS84ArrayToCartesianArray(
      this._positions
    )

    let curvePoints = []
    const pointCount = cartesianPositions.length

    if (this.curveType === 'auto') {
      if (pointCount === 2) {
        curvePoints = this._calculateLinear(cartesianPositions)
      } else if (pointCount === 3) {
        curvePoints = this._calculateQuadraticBezier(cartesianPositions)
      } else if (pointCount === 4) {
        curvePoints = this._calculateCubicBezier(cartesianPositions)
      } else {
        curvePoints = this._calculateCardinalSpline(cartesianPositions)
      }
    } else if (this.curveType === 'quadratic' && pointCount >= 3) {
      curvePoints = this._calculateQuadraticBezier(
        cartesianPositions.slice(0, 3)
      )
    } else if (this.curveType === 'cubic' && pointCount >= 4) {
      curvePoints = this._calculateCubicBezier(cartesianPositions.slice(0, 4))
    } else if (this.curveType === 'spline') {
      curvePoints = this._calculateCardinalSpline(cartesianPositions)
    } else {
      curvePoints = this._calculateLinear(cartesianPositions)
    }

    return curvePoints
  }

  /**
   * Calculates linear for BezierCurve.
   * @param points Ordered input points.
   * @returns Uniformly spaced samples along the line.
   */
  _calculateLinear(points: C.Cartesian3[]) {
    if (points.length < 2) return points

    const result = []
    const p0 = points[0]
    const p1 = points[1]

    for (let i = 0; i <= this.resolution; i++) {
      const t = i / this.resolution
      const point = new Cesium.Cartesian3(
        p0.x + t * (p1.x - p0.x),
        p0.y + t * (p1.y - p0.y),
        p0.z + t * (p1.z - p0.z)
      )
      result.push(point)
    }

    return result
  }

  /**
   * Calculates quadratic bezier for BezierCurve.
   * @param points [P0, P1, P2]
   * @returns Interpolated positions on the quadratic Bézier curve.
   */
  _calculateQuadraticBezier(points: C.Cartesian3[]) {
    if (points.length < 3) return points

    const result = []
    const [p0, p1, p2] = points

    for (let i = 0; i <= this.resolution; i++) {
      const t = i / this.resolution
      const u = 1 - t

      // B(t) = (1-t)²P0 + 2(1-t)tP1 + t²P2
      const point = new Cesium.Cartesian3(
        u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
        u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
        u * u * p0.z + 2 * u * t * p1.z + t * t * p2.z
      )
      result.push(point)
    }

    return result
  }

  /**
   * Calculates cubic bezier for BezierCurve.
   * @param points [P0, P1, P2, P3]
   * @returns Interpolated positions on the cubic Bézier curve.
   */
  _calculateCubicBezier(points: C.Cartesian3[]) {
    if (points.length < 4) return points

    const result = []
    const [p0, p1, p2, p3] = points

    for (let i = 0; i <= this.resolution; i++) {
      const t = i / this.resolution
      const u = 1 - t

      // B(t) = (1-t)³P0 + 3(1-t)²tP1 + 3(1-t)t²P2 + t³P3
      const point = new Cesium.Cartesian3(
        u * u * u * p0.x +
          3 * u * u * t * p1.x +
          3 * u * t * t * p2.x +
          t * t * t * p3.x,
        u * u * u * p0.y +
          3 * u * u * t * p1.y +
          3 * u * t * t * p2.y +
          t * t * t * p3.y,
        u * u * u * p0.z +
          3 * u * u * t * p1.z +
          3 * u * t * t * p2.z +
          t * t * t * p3.z
      )
      result.push(point)
    }

    return result
  }

  /**
   * Calculates multi segment bezier for BezierCurve.
   * @param points Ordered input points.
   * @returns Samples along the piecewise Bézier curve.
   */
  _calculateMultiSegmentBezier(points: C.Cartesian3[]) {
    if (points.length < 4) {
      return points.length === 3
        ? this._calculateQuadraticBezier(points)
        : this._calculateLinear(points)
    }

    return this._calculateContinuousCubicBezier(points)
  }

  /**
   * Calculates continuous cubic bezier for BezierCurve.
   * @param points Ordered input points.
   * @returns Samples along the connected cubic Bézier segments.
   */
  _calculateContinuousCubicBezier(points: C.Cartesian3[]) {
    if (points.length < 4) {
      return this._calculateQuadraticBezier(points.slice(0, 3))
    }

    const result = []

    if (points.length === 4) {
      return this._calculateCubicBezier(points)
    }

    const keyPoints = points
    const segments = keyPoints.length - 1

    for (let i = 0; i < segments; i++) {
      const p0 = keyPoints[Math.max(0, i - 1)]
      const p1 = keyPoints[i]
      const p2 = keyPoints[i + 1]
      const p3 = keyPoints[Math.min(keyPoints.length - 1, i + 2)]

      // Derive the tangents from a Catmull-Rom spline.
      const segmentPoints = this._generateBezierControlPoints(p0, p1, p2, p3)
      const segmentCurve = this._calculateCubicBezier(segmentPoints)

      const startFrom = i === 0 ? 0 : 1
      result.push(...segmentCurve.slice(startFrom))
    }

    return result
  }

  /**
   * Derives cubic control points from neighboring spline vertices.
   * @param p0 P0.
   * @param p1 P1.
   * @param p2 P2.
   * @param p3 P3.
   * @returns Control points for the adjacent Bézier segments.
   */
  _generateBezierControlPoints(
    p0: C.Cartesian3,
    p1: C.Cartesian3,
    p2: C.Cartesian3,
    p3: C.Cartesian3
  ) {
    // Catmull-Rom to Bezier conversion
    const tension = 0.5

    const t1 = new Cesium.Cartesian3(
      tension * (p2.x - p0.x),
      tension * (p2.y - p0.y),
      tension * (p2.z - p0.z)
    )

    const t2 = new Cesium.Cartesian3(
      tension * (p3.x - p1.x),
      tension * (p3.y - p1.y),
      tension * (p3.z - p1.z)
    )

    const cp1 = new Cesium.Cartesian3(
      p1.x + t1.x / 3,
      p1.y + t1.y / 3,
      p1.z + t1.z / 3
    )

    const cp2 = new Cesium.Cartesian3(
      p2.x - t2.x / 3,
      p2.y - t2.y / 3,
      p2.z - t2.z / 3
    )

    return [p1, cp1, cp2, p2]
  }

  /**
   * Calculates cardinal spline for BezierCurve.
   * @param points Ordered input points.
   * @returns Interpolated samples of the cardinal spline.
   */
  _calculateCardinalSpline(points: C.Cartesian3[]) {
    if (points.length < 3) {
      return this._calculateLinear(points)
    }

    const result = []
    const tension = 0.5

    // Repeat the endpoints so the spline passes through the first and last vertices.
    const extendedPoints = [points[0], ...points, points[points.length - 1]]

    for (let i = 1; i < extendedPoints.length - 2; i++) {
      const p0 = extendedPoints[i - 1]
      const p1 = extendedPoints[i]
      const p2 = extendedPoints[i + 1]
      const p3 = extendedPoints[i + 2]

      // Cardinal spline interpolation
      for (let t = 0; t <= 1; t += 1 / this.resolution) {
        if (i === 1 && t === 0) {
          result.push(p1)
          continue
        }

        const t2 = t * t
        const t3 = t2 * t

        const h1 = 2 * t3 - 3 * t2 + 1
        const h2 = -2 * t3 + 3 * t2
        const h3 = t3 - 2 * t2 + t
        const h4 = t3 - t2

        const tan1 = new Cesium.Cartesian3(
          tension * (p2.x - p0.x),
          tension * (p2.y - p0.y),
          tension * (p2.z - p0.z)
        )

        const tan2 = new Cesium.Cartesian3(
          tension * (p3.x - p1.x),
          tension * (p3.y - p1.y),
          tension * (p3.z - p1.z)
        )

        const point = new Cesium.Cartesian3(
          h1 * p1.x + h2 * p2.x + h3 * tan1.x + h4 * tan2.x,
          h1 * p1.y + h2 * p2.y + h3 * tan1.y + h4 * tan2.y,
          h1 * p1.z + h2 * p2.z + h3 * tan1.z + h4 * tan2.z
        )

        result.push(point)
      }
    }

    return result
  }

  /**
   * Updates curve for BezierCurve.
   */
  _updateCurve(): void {
    const curvePoints = this._calculateBezierPoints()
    this._delegate.polyline.positions = curvePoints

    if (this.showControlPoints) {
      this._updateControlPoints()
    }
  }

  /**
   * Updates control points for BezierCurve.
   */
  _updateControlPoints(): void {
    this._clearControlPoints()

    if (!this.showControlPoints) return

    const cartesianPositions = Transform.transformWGS84ArrayToCartesianArray(
      this._positions
    )

    cartesianPositions.forEach(
      (position: import('cesium').Cartesian3, index: number) => {
        const controlPoint = new Cesium.Entity({
          position: position,
          point: {
            ...this.controlPointStyle,
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
          },
          label: {
            text: `C${index}`,
            font: '12pt sans-serif',
            pixelOffset: new Cesium.Cartesian2(0, -25),
            fillColor: Cesium.Color.WHITE,
            outlineColor: Cesium.Color.BLACK,
            outlineWidth: 1,
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
          },
        })

        this._layer?.delegate?.entities?.add(controlPoint)
        this._controlPointEntities.push(controlPoint)
      }
    )
  }

  /**
   * Clears control points for BezierCurve.
   */
  _clearControlPoints(): void {
    this._controlPointEntities.forEach((entity: C.Entity) => {
      this._layer?.delegate?.entities?.remove(entity)
    })
    this._controlPointEntities = []
  }

  /** Removes the auxiliary handles from the current entity collection. */
  _removedHook(): void {
    this._clearControlPoints()
  }

  /**
   * Prepares the renderable geometry and appearance before the overlay enters its layer.
   */
  _mountedHook(): void {
    this.positions = this._positions
  }

  /**
   * Configures curve type for BezierCurve.
   * @param type 'linear' | 'quadratic' | 'cubic' | 'auto' | 'spline'
   * @returns This instance for chaining.
   */
  setCurveType(type: string): this {
    this.curveType = type
    this._updateCurve()
    return this
  }

  /**
   * Configures resolution for BezierCurve.
   * @param resolution Resolution.
   * @returns This instance for chaining.
   */
  setResolution(resolution: number): this {
    this.resolution = Math.max(10, Math.min(1000, resolution))
    this._updateCurve()
    return this
  }

  /**
   * Configures show control points for BezierCurve.
   * @param show Visibility flag.
   * @returns This instance for chaining.
   */
  setShowControlPoints(show: boolean): this {
    this.showControlPoints = show
    if (show) {
      this._updateControlPoints()
    } else {
      this._clearControlPoints()
    }
    return this
  }

  /**
   * Configures the text and appearance of the attached label.
   * @param text Text displayed by the label.
   * @param textStyle Label graphics options.
   * @returns This instance for chaining.
   */
  setLabel(text: string, textStyle?: Record<string, any>): this {
    if (text) {
      const curvePoints = this._calculateBezierPoints()
      if (curvePoints.length > 0) {
        const midIndex = Math.floor(curvePoints.length / 2)
        this._delegate.label = {
          text: text,
          position: curvePoints[midIndex],
          ...textStyle,
        }
      }
    }
    return this
  }

  /**
   * Applies rendering options to the current graphics.
   * @param style Rendering options.
   * @returns This instance for chaining.
   */
  setStyle(
    style: import('cesium').PolylineGraphics.ConstructorOptions &
      Record<string, unknown>
  ): this {
    if (Object.keys(style).length === 0) {
      return this
    }

    delete style['positions']
    Util.merge(this._style, style)
    Util.merge(this._delegate.polyline, style)

    if (style.controlPointStyle) {
      this.controlPointStyle = {
        ...this.controlPointStyle,
        ...style.controlPointStyle,
      }
      if (this.showControlPoints) {
        this._updateControlPoints()
      }
    }

    return this
  }

  /**
   * Retrieves curve length for BezierCurve.
   * @returns Length.
   */
  getCurveLength(): number {
    const curvePoints = this._calculateBezierPoints()
    let length = 0

    for (let i = 1; i < curvePoints.length; i++) {
      length += Cesium.Cartesian3.distance(curvePoints[i - 1], curvePoints[i])
    }

    return length
  }

  /**
   * Retrieves point at parameter for BezierCurve.
   * @param t Normalized curve parameter from zero to one.
   * @returns The Cartesian position at the requested curve parameter.
   */
  getPointAtParameter(t: number) {
    t = Math.max(0, Math.min(1, t))
    const curvePoints = this._calculateBezierPoints()
    const index = Math.floor(t * (curvePoints.length - 1))
    return curvePoints[index] || curvePoints[curvePoints.length - 1]
  }

  /**
   * Releases resources owned by this instance.
   */
  destroy(): void {
    this._clearControlPoints()
  }
}

Overlay.registerType('bezier_curve')

export default BezierCurve
