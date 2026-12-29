/**
 * @Author : Caven Chen
 */

import type Overlay from '../../overlay/Overlay'
import type * as C from 'cesium'
import { Cesium, Supercluster } from '../../../libs'
import State from '../../state/State'
import Layer from '../Layer'
import Parse from '../../parse/Parse'
import { Util } from '../../utils'

const DEF_OPT = {
  radius: 60,
  maxZoom: 25,
  style: 'circle',
  image: '',
  gradientColors: {
    0.0001: Cesium.Color.DEEPSKYBLUE,
    0.001: Cesium.Color.GREEN,
    0.01: Cesium.Color.ORANGE,
    0.1: Cesium.Color.RED,
  },
  gradientImages: {},
  showCount: true,
  fontSize: 12,
  clusterSize: 16,
  fontColor: Cesium.Color.BLACK,
  /**
   * Retrieves count offset for ClusterLayer.
   * @param count Count.
   */
  getCountOffset: (count: number) => {
    return {
      x: -3.542857 * String(count).length + 1.066667,
      y: String(count).length > 3 ? 5 : 4,
    }
  },
}

/** Adds cluster layer data to the scene. */
class ClusterLayer extends Layer<import('cesium').PrimitiveCollection> {
  /** Generated cluster marker images keyed by style and count. */
  _imageCache: Record<string, string> = {}

  /** Configuration applied to the current session. */
  _options: Record<string, any>

  /** Billboards used by ClusterLayer. */
  _billboards: any

  /** Labels used by ClusterLayer. */
  _labels: any

  /** Cluster used by ClusterLayer. */
  _cluster: Supercluster

  /** All count used by ClusterLayer. */
  _allCount: number

  /** Changed remove callback used by ClusterLayer. */
  _changedRemoveCallback: any

  /** Last changed time used by ClusterLayer. */
  _lastChangedTime: any

  /**
   * Initializes ClusterLayer with its Cesium PrimitiveCollection instance.
   * @param id Application identifier.
   * @param options Configuration options.
   */
  constructor(id?: string, options: Record<string, any> = {}) {
    super(id)
    this._delegate = new Cesium.PrimitiveCollection()
    this._options = {
      ...DEF_OPT,
      ...options,
    }
    this._billboards = this._delegate.add(new Cesium.BillboardCollection())
    this._labels = this._delegate.add(new Cesium.LabelCollection())
    this._cluster = new Supercluster({
      radius: this._options.radius,
      maxZoom: this._options.maxZoom,
    })
    this._allCount = 0
    this._changedRemoveCallback = undefined
    this._lastChangedTime = null
    this._state = State.INITIALIZED
  }

  /**
   * Returns the registered type identifier for this cluster layer.
   * @returns Registered type identifier.
   */
  get type(): string {
    return Layer.getLayerType('cluster')
  }

  /**
   * Adds overlay for ClusterLayer.
   * @param overlay Overlay instance.
   */
  _addOverlay(overlay: Overlay): void {}

  /**
   * Removes overlay for ClusterLayer.
   * @param overlay Overlay instance.
   */
  _removeOverlay(overlay: Overlay): void {}

  /**
   * Retrieves circle image for ClusterLayer.
   * @param color Display color.
   * @param count Count.
   * @returns A rasterized circle suitable for use as a marker.
   */
  _getCircleImage(color: C.Color, count: number): string {
    let size = this._options.clusterSize * (String(count).length + 1)
    let key = color.toCssColorString() + '-' + count
    if (!this._imageCache[key]) {
      let canvas = document.createElement('canvas')
      canvas.width = size
      canvas.height = size
      let context2D = canvas.getContext('2d')
      if (!context2D) throw new Error('Canvas 2D context is unavailable')
      context2D.save()
      context2D.scale(size / 24, size / 24) //Added to auto-generated code to scale up to desired size.
      context2D.fillStyle = color.withAlpha(0.2).toCssColorString() //Modified from auto-generated code.
      context2D.beginPath()
      context2D.arc(12, 12, 9, 0, 2 * Math.PI)
      context2D.closePath()
      context2D.fill()
      context2D.beginPath()
      context2D.arc(12, 12, 6, 0, 2 * Math.PI)
      context2D.fillStyle = color.toCssColorString()
      context2D.closePath()
      context2D.fill()
      context2D.restore()
      this._imageCache[key] = canvas.toDataURL()
    }
    return this._imageCache[key]
  }

  /**
   * Retrieves clustering image for ClusterLayer.
   * @param color Display color.
   * @param count Count.
   * @returns A marker image for the cluster size.
   */
  _getClusteringImage(color: C.Color, count: number): string {
    let size = this._options.clusterSize * (String(count).length + 1)
    let key = color.toCssColorString() + '-' + count
    let startAngle = -Math.PI / 12
    let angle = Math.PI / 2
    let intervalAngle = Math.PI / 6
    if (!this._imageCache[key]) {
      let canvas = document.createElement('canvas')
      canvas.width = size
      canvas.height = size
      let context2D = canvas.getContext('2d')
      if (!context2D) throw new Error('Canvas 2D context is unavailable')
      context2D.save()
      context2D.scale(size / 24, size / 24) //Added to auto-generated code to scale up to desired size.
      context2D.beginPath()
      context2D.arc(12, 12, 6, 0, 2 * Math.PI)
      context2D.fillStyle = color.toCssColorString()
      context2D.fill()
      context2D.closePath()
      context2D.lineWidth = 2
      for (let i = 0; i < 3; i++) {
        context2D.beginPath()
        context2D.arc(12, 12, 8, startAngle, startAngle + angle, false)
        context2D.strokeStyle = color.withAlpha(0.4).toCssColorString()
        context2D.stroke()
        context2D.arc(12, 12, 11, startAngle, startAngle + angle, false)
        context2D.strokeStyle = color.withAlpha(0.2).toCssColorString()
        context2D.stroke()
        context2D.closePath()
        startAngle = startAngle + angle + intervalAngle
      }
      context2D.restore()
      this._imageCache[key] = canvas.toDataURL()
    }
    return this._imageCache[key]
  }

  /**
   * Retrieves cluster image for ClusterLayer.
   * @param count Count.
   * @returns Image.
   */
  _getClusterImage(count: number) {
    let rate = count / this._allCount
    let image = undefined
    if (this._options.style === 'custom') {
      let keys = Object.keys(this._options.gradientImages).sort(
        (a, b) => Number(a) - Number(b)
      )
      for (let i = keys.length - 1; i >= 0; i--) {
        if (rate >= Number(keys[i])) {
          image = this._options.gradientImages[keys[i]]
          break
        }
      }
      if (!image) {
        image = this._options.gradientImages[keys[0]]
      }
    } else {
      let keys = Object.keys(this._options.gradientColors).sort(
        (a, b) => Number(a) - Number(b)
      )
      let color = undefined
      for (let i = keys.length - 1; i >= 0; i--) {
        if (rate >= Number(keys[i])) {
          color = this._options.gradientColors[keys[i]]
          break
        }
      }
      if (!color) {
        color = this._options.gradientColors[keys[0]]
      }
      image =
        this._options.style === 'circle'
          ? this._getCircleImage(color, count)
          : this._getClusteringImage(color, count)
    }
    return image
  }

  /**
   * Changes cluster for ClusterLayer.
   * @param time Simulation time.
   */
  _changeCluster(time: C.JulianDate): void {
    let now = Cesium.getTimestamp()
    if (this._lastChangedTime && now - this._lastChangedTime <= 1000) {
      return
    }
    this._lastChangedTime = now
    this._cache = Object.create(null)
    this._billboards.removeAll()
    this._labels.removeAll()
    let rectangle = this._viewer.camera.computeViewRectangle()
    if (!rectangle) {
      rectangle = this._viewer.viewBounds
    }
    if (this._allCount) {
      let result = this._cluster.getClusters(
        [
          Cesium.Math.toDegrees(rectangle.west),
          Cesium.Math.toDegrees(rectangle.south),
          Cesium.Math.toDegrees(rectangle.east),
          Cesium.Math.toDegrees(rectangle.north),
        ],
        this._viewer.zoom
      )
      result.forEach((item) => {
        let overlayId = Util.uuid()
        if (item.properties.cluster) {
          let count = item.properties.point_count
          let billboard = this._billboards.add({
            position: Cesium.Cartesian3.fromDegrees(
              +item.geometry.coordinates[0],
              +item.geometry.coordinates[1]
            ),
            image: this._getClusterImage(count),
          })
          billboard.layerId = this.layerId
          billboard.overlayId = overlayId
          billboard.attr = { count: count }
          this._cache[overlayId] = billboard
          if (this._options.showCount) {
            let label = this._labels.add({
              position: Cesium.Cartesian3.fromDegrees(
                +item.geometry.coordinates[0],
                +item.geometry.coordinates[1]
              ),
              text: String(count),
              font: `${this._options.fontSize} px sans-serif`,
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
              fillColor: this._options.fontColor,
              scale: 0.8,
              pixelOffset: this._options.getCountOffset(count),
            })
            label.layerId = this.layerId
            label.overlayId = overlayId
            label.attr = { count: count }
            this._cache[overlayId] = label
          }
        } else {
          let billboard = this._billboards.add({
            position: Cesium.Cartesian3.fromDegrees(
              +item.geometry.coordinates[0],
              +item.geometry.coordinates[1]
            ),
            image: this._options.image,
            ...item.properties.style,
          })
          billboard.layerId = this.layerId
          billboard.overlayId = overlayId
          billboard.attr = item.properties
          this._cache[overlayId] = billboard
        }
      })
    }
  }

  /**
   * Runs after attachment to initialize resources that depend on the parent.
   */
  _addedHook(): void {
    this._changedRemoveCallback = this._viewer.camera.changed.addEventListener(
      this._changeCluster,
      this
    )
  }

  /**
   * Releases attachment-specific resources when the parent removes this object.
   */
  _removedHook(): void {
    this._changedRemoveCallback && this._changedRemoveCallback()
  }

  /**
   * Configures points for ClusterLayer.
   * @param points Ordered input points.
   * @returns This instance for chaining.
   */
  setPoints(points: any[] = []): this {
    if (points.length) {
      this._allCount = points.length
      this._cluster.load(
        points.map((item) => {
          let position = Parse.parsePosition(item)
          return {
            type: 'Feature',
            geometry: {
              type: 'Point',
              coordinates: [position.lng, position.lat],
            },
            properties: item.attr || {},
          }
        })
      )
    }
    return this
  }

  /**
   * Clears the cluster layer.
   * @returns This instance for chaining.
   */
  clear(): this {
    this._cache = Object.create(null)
    this._allCount = 0
    this._state = State.CLEARED
    return this
  }
}

Layer.registerType('cluster')

export default ClusterLayer
