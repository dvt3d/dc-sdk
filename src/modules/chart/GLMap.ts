/**
 * @Author : Caven Chen
 */

import { Cesium } from '../../libs'
const { Cartesian3, Ellipsoid, Math: CesiumMath } = Cesium

/**
 * Connects ECharts coordinate conversion to the Cesium camera.
 * @param api Api.
 */
function GLMapCoordSys(this: Record<string, any>, api: any) {
  this._api = api
  this._viewer = Object(api.getZr()).viewer
  this._mapOffset = [0, 0]
  this.dimensions = ['lng', 'lat']
}

/**
 * Retrieves viewer for GLMap.
 * @returns Viewer.
 */
GLMapCoordSys.prototype.getViewer = function (this: Record<string, any>) {
  return this._viewer
}

/**
 * Configures map offset for GLMap.
 * @param mapOffset Map offset.
 * @returns This instance for chaining.
 */
GLMapCoordSys.prototype.setMapOffset = function (
  this: Record<string, any>,
  mapOffset: number[]
) {
  this._mapOffset = mapOffset
  return this
}

/**
 * Projects a geographic data point onto the chart canvas.
 * @param data Input data.
 */
GLMapCoordSys.prototype.dataToPoint = function (
  this: Record<string, any>,
  data: any
) {
  let result: number[] = []
  let cartesian3 = Cartesian3.fromDegrees(data[0], data[1])
  if (!cartesian3) {
    return result
  }
  let up = Ellipsoid.WGS84.geodeticSurfaceNormal(cartesian3, new Cartesian3())
  let cd = this._viewer.camera.direction
  if (Cartesian3.dot(up, cd) >= 0) {
    return result
  }
  let coords = this._viewer.scene.cartesianToCanvasCoordinates(cartesian3)
  if (!coords) {
    return result
  }
  return [coords.x - this._mapOffset[0], coords.y - this._mapOffset[1]]
}

/**
 * Converts a point on the chart canvas to geographic coordinates.
 * @param point Point.
 */
GLMapCoordSys.prototype.pointToData = function (
  this: Record<string, any>,
  point: any
) {
  let ellipsoid = this._viewer.scene.globe.ellipsoid
  let cartesian3 = new Cartesian3(
    point[0] + this._mapOffset[0],
    point[1] + this._mapOffset[1],
    0
  )
  let cartographic = ellipsoid.cartesianToCartographic(cartesian3)
  return [
    CesiumMath.toDegrees(cartographic.longitude),
    CesiumMath.toDegrees(cartographic.latitude),
  ]
}

/**
 * Attaches the globe coordinate system to matching ECharts series.
 * @param ecModel Ec model.
 * @param api Api.
 */
GLMapCoordSys.create = function (ecModel: any, api: any) {
  let coordinateSys: typeof GLMapCoordSys.prototype
  ecModel.eachComponent('GLMap', function (model: any) {
    coordinateSys = new (
      GLMapCoordSys as unknown as new (
        api: any
      ) => typeof GLMapCoordSys.prototype
    )(api)
    coordinateSys.setMapOffset(model['__mapOffset'] || [0, 0])
    model.coordinateSystem = coordinateSys
  })
  ecModel.eachSeries(function (model: any) {
    'GLMap' === model.get('coordinateSystem') &&
      (model.coordinateSystem = coordinateSys)
  })
}

GLMapCoordSys.dimensions = ['lng', 'lat']

/**
 * Adds glmap coord sys function for GLMap.
 * @param echarts Echarts.
 */
function addGLMapCoordSysFunction(echarts: any) {
  /**
   * Retrieves view rect for GLMap.
   */
  GLMapCoordSys.prototype.getViewRect = function (this: Record<string, any>) {
    let api = this._api
    return new echarts.graphic.BoundingRect(
      0,
      0,
      api.getWidth(),
      api.getHeight()
    )
  }

  /**
   * Retrieves roam transform for GLMap.
   */
  GLMapCoordSys.prototype.getRoamTransform = function () {
    return echarts.matrix.create()
  }
}

let existGLMap = false

/**
 * Registers glmap for GLMap.
 * @param echarts Echarts.
 */
export function registerGLMap(echarts: any) {
  if (existGLMap) {
    return
  }
  const {
    registerAction,
    registerCoordinateSystem,
    extendComponentModel,
    extendComponentView,
  } = echarts

  extendComponentModel({
    type: 'GLMap',
    /**
     * Retrieves viewer for GLMap.
     * @returns The viewer registered under the supplied identifier.
     */
    getViewer() {
      return Object(this.getZr()).viewer
    },
    defaultOption: {
      roam: false,
    },
  })

  extendComponentView({
    type: 'GLMap',
    /**
     * Initializes the glmap.
     * @param ecModel Ec model.
     * @param api Api.
     */
    init: function (this: Record<string, any>, ecModel: any, api: any) {
      this.api = api
      let viewer = api.getZr().viewer
      viewer.clock.onTick.addEventListener(this.moveHandler, this)
    },
    /**
     * Provides move handler for GLMap.
     */
    moveHandler: function (this: Record<string, any>) {
      if (this.api.getZr().dom.style.visibility !== 'hidden') {
        this.api.dispatchAction({
          type: 'GLMapRoam',
        })
      }
    },

    /**
     * Provides render for GLMap.
     * @param t T.
     * @param e Event dispatched by the active input handler.
     * @param i I.
     */
    render: function (t: number, e: any, i: number) {},

    /**
     * Disposes the glmap.
     */
    dispose: function (this: Record<string, any>) {
      let viewer = this.api.getZr().viewer
      viewer.clock.onTick.removeEventListener(this.moveHandler, this)
    },
  })

  addGLMapCoordSysFunction(echarts)

  registerCoordinateSystem('GLMap', GLMapCoordSys)

  registerAction(
    {
      type: 'GLMapRoam',
      event: 'GLMapRoam',
      update: 'updateLayout',
    },
    function (payload: any, ecModel: any) {}
  )
  existGLMap = true
}
