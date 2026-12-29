/**
 * @Author : Caven Chen
 */

import type Position from '../../position/Position'
import type { PositionLike } from '../../../types'
import type * as C from 'cesium'
import { Cesium } from '../../../libs'
import Overlay from '../Overlay'
import State from '../../state/State'
import Parse from '../../parse/Parse'
import { Transform } from '../../transform'
import { Util } from '../../utils'
import { IMG_PARTICLES } from '../../images/base64'

const DEF_STYLE = {
  color: Cesium.Color.ORANGE,
}

/** Renders a light cylinder primitive overlay on a map layer. */
class LightCylinderPrimitive extends Overlay {
  /** Geographic center of the geometry. */
  _center: Position

  /** Length used by LightCylinderPrimitive. */
  _length: number

  /** Top radius used by LightCylinderPrimitive. */
  _topRadius: number

  /** Bottom radius used by LightCylinderPrimitive. */
  _bottomRadius: number

  /**
   * Initializes LightCylinderPrimitive with its Cesium PrimitiveCollection instance.
   * @param center Geographic center.
   * @param length Length.
   * @param topRadius Top radius.
   * @param bottomRadius Bottom radius.
   */
  constructor(
    center: import('../../position/Position').default,
    length: number,
    topRadius: number,
    bottomRadius: number
  ) {
    super()
    this._center = Parse.parsePosition(center)
    this._length = length || 100
    this._topRadius = topRadius || 1
    this._bottomRadius = bottomRadius || 50
    this._delegate = new Cesium.PrimitiveCollection()
    this._style = { ...DEF_STYLE }
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this light cylinder primitive.
   * @returns Registered type identifier.
   */
  get type(): string | undefined {
    return Overlay.getOverlayType('light-cylinder-primitive')
  }

  /**
   * Updates the geographic center for this light cylinder primitive.
   * @param position Geographic position.
   */
  set center(position: PositionLike) {
    this._center = Parse.parsePosition(position)
    this._updatePrimitives()
  }

  /**
   * Returns the geographic center for this light cylinder primitive.
   * @returns Geographic center.
   */
  get center(): Position {
    return this._center
  }

  /**
   * Updates the length for this light cylinder primitive.
   * @param length Length.
   */
  set length(length: number) {
    this._length = length
    this._updatePrimitives()
  }

  /**
   * Returns the length for this light cylinder primitive.
   * @returns Length.
   */
  get length(): number {
    return this._length
  }

  /**
   * Updates the top radius for this light cylinder primitive.
   * @param topRadius Top radius.
   */
  set topRadius(topRadius: number) {
    this._topRadius = topRadius
    this._updatePrimitives()
  }

  /**
   * Returns the top radius for this light cylinder primitive.
   * @returns Top radius.
   */
  get topRadius(): number {
    return this._topRadius
  }

  /**
   * Updates the bottom radius for this light cylinder primitive.
   * @param bottomRadius Bottom radius.
   */
  set bottomRadius(bottomRadius: number) {
    this._bottomRadius = bottomRadius
    this._updatePrimitives()
  }

  /**
   * Returns the bottom radius for this light cylinder primitive.
   * @returns Bottom radius.
   */
  get bottomRadius(): number {
    return this._bottomRadius
  }

  /**
   * Computes ellipse positions for LightCylinderPrimitive.
   * @param center Geographic center.
   * @param radius Radius.
   * @returns Pnts.
   */
  _computeEllipsePositions(
    center: import('../../position/Position').default,
    radius: number
  ) {
    let cep = Cesium.EllipseGeometryLibrary.computeEllipsePositions(
      {
        center: Transform.transformWGS84ToCartesian(center),
        semiMajorAxis: radius,
        semiMinorAxis: radius,
        rotation: 0,
        granularity: 0.005,
      },
      false,
      true
    )
    let pnts = Cesium.Cartesian3.unpackArray(cep.outerPositions)
    pnts.push(pnts[0])
    return pnts
  }

  /**
   * Creates cylinder instance for LightCylinderPrimitive.
   * @param topPts Top pts.
   * @param bottomPts Bottom pts.
   * @param height Height.
   * @returns A Cesium geometry instance for the cylinder.
   */
  _createCylinderInstance(
    topPts: C.Cartesian3[],
    bottomPts: C.Cartesian3[],
    height: number
  ) {
    let new_pts = bottomPts.slice()
    let length = bottomPts.length
    let len_2 = 2 * length
    let sts = []
    let st_interval = 1.0 / (length - 1)
    let define_indices = []
    let ep = []
    /**
     * Adds height for LightCylinderPrimitive.
     * @param p P.
     * @param alt Altitude in meters.
     */
    const addHeight = (p: any, alt: number = 0) => {
      let c = Cesium.Cartographic.fromCartesian(p)
      c.height += alt
      return Cesium.Cartographic.toCartesian(c)
    }
    for (let i = 0; i < length; i++) {
      ep.push(addHeight(topPts[i], height))
      sts.push(i * st_interval, 0)
      let i_1 = i + 1
      let i_11 = (i + 1) % length
      let len_2_i_1 = len_2 - i_1
      define_indices.push(...[len_2_i_1 - 1, len_2_i_1, i])
      define_indices.push(...[i, i_11, len_2_i_1 - 1])
    }

    for (let i = 0; i < ep.length; i++) {
      new_pts.push(ep[length - i - 1])
      sts.push(1 - i * st_interval, 1)
    }

    let polygon = Cesium.PolygonGeometry.createGeometry(
      new Cesium.PolygonGeometry({
        polygonHierarchy: new Cesium.PolygonHierarchy(new_pts),
        perPositionHeight: true,
      })
    )
    if (!polygon?.attributes.st) throw new Error('Invalid cylinder geometry')
    polygon.indices = define_indices
    polygon.attributes.st.values = sts
    return new Cesium.GeometryInstance({
      geometry: polygon,
    })
  }

  /**
   * Retrieves circle image for LightCylinderPrimitive.
   * @returns Canvas.
   */
  _getCircleImage() {
    let canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 512
    let ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D context is unavailable')
    ctx.fillStyle = 'rgba(255,255,255,0)'
    ctx.strokeStyle = 'rgba(255, 255, 255,255)'
    ctx.setLineDash([50, 50])
    ctx.lineWidth = 30
    ctx.beginPath()
    ctx.arc(256, 256, 150, 0, Math.PI * 2, true)
    ctx.stroke()
    ctx.restore()
    return canvas
  }

  /**
   * Retrieves particles image for LightCylinderPrimitive.
   * @param image Image.
   * @returns Canvas.
   */
  _getParticlesImage(image: any) {
    let canvas = document.createElement('canvas')
    canvas.width = 64
    canvas.height = 256
    let ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D context is unavailable')
    ctx.clearRect(0, 0, 64, 256)
    ctx.drawImage(image, 0, 0)
    ctx.drawImage(image, 33, 0)
    return canvas
  }

  /**
   * Updates primitives for LightCylinderPrimitive.
   */
  _updatePrimitives(): void {
    this._delegate.removeAll()

    const isGround = this._center.alt === 0

    let topPositions = this._computeEllipsePositions(
      this._center,
      this._topRadius
    )
    let innerBottomPostions = this._computeEllipsePositions(
      this._center,
      this._bottomRadius * 0.7
    )
    let bottomPositions = this._computeEllipsePositions(
      this._center,
      this._bottomRadius
    )

    // update buttom circle
    const circleOpt = {
      geometryInstances: new Cesium.GeometryInstance({
        geometry: new Cesium.PolygonGeometry({
          polygonHierarchy: new Cesium.PolygonHierarchy(
            this._computeEllipsePositions(this._center, this._bottomRadius * 2)
          ),
          perPositionHeight: !isGround,
        }),
      }),
    }

    // ring
    let ring = isGround
      ? new Cesium.GroundPrimitive(circleOpt)
      : new Cesium.Primitive(circleOpt)

    ring.appearance = new Cesium.EllipsoidSurfaceAppearance({
      material: Cesium.Material.fromType(Cesium.Material.CircleRingType, {
        color: this._style.color,
      }),
    })

    // circle
    let circle = isGround
      ? new Cesium.GroundPrimitive(circleOpt)
      : new Cesium.Primitive(circleOpt)

    circle.appearance = new Cesium.EllipsoidSurfaceAppearance({
      material: Cesium.Material.fromType(Cesium.Material.CircleRotateType, {
        color: this._style.color,
        image: this._getCircleImage(),
      }),
    })

    // cylinder
    let cylinder = new Cesium.Primitive({
      geometryInstances: this._createCylinderInstance(
        topPositions,
        innerBottomPostions,
        this._length
      ),
      appearance: new Cesium.EllipsoidSurfaceAppearance({
        material: Cesium.Material.fromType(Cesium.Material.CylinderFadeType, {
          color: this._style.color,
        }),
      }),
      asynchronous: false,
    })

    if (isGround) {
      Cesium.GroundPrimitive.initializeTerrainHeights().then(() => {
        this._delegate.add(ring)
        this._delegate.add(circle)
        this._delegate.add(cylinder)
      })
    } else {
      this._delegate.add(ring)
      this._delegate.add(circle)
      this._delegate.add(cylinder)
    }

    // particles
    Cesium.Resource.fetchImage({ url: IMG_PARTICLES })?.then((image) => {
      let particles = new Cesium.Primitive({
        geometryInstances: this._createCylinderInstance(
          topPositions,
          bottomPositions,
          this._length
        ),
        appearance: new Cesium.EllipsoidSurfaceAppearance({
          material: Cesium.Material.fromType(
            Cesium.Material.CylinderParticlesType,
            {
              color: this._style.color,
              image: this._getParticlesImage(image),
            }
          ),
        }),
        asynchronous: false,
      })
      this._delegate.add(particles)
    })
  }

  /**
   * Prepares the renderable geometry and appearance before the overlay enters its layer.
   */
  _mountedHook(): void {
    /**
     *  set the positions
     */
    this.center = this._center
  }

  /**
   * Updates the light cylinder primitive.
   * @param frameState Frame state.
   */
  update(frameState: any): void {
    this._delegate.update(frameState)
  }

  /**
   * Applies rendering options to the current graphics.
   * @param style Rendering options.
   * @returns This instance for chaining.
   */
  setStyle(style: Record<string, any>): this {
    if (!style || Object.keys(style).length === 0) {
      return this
    }
    Util.merge(this._style, style)
    return this
  }

  /**
   * Releases resources owned by this instance.
   */
  destroy(): void {
    return Cesium.destroyObject(this)
  }
}

Overlay.registerType('light-cylinder-primitive')

export default LightCylinderPrimitive
