/**
 * @Author : Caven Chen
 */

import { Cesium } from '../../libs'
import ImageryType from './ImageryType'
import AMapImageryProvider from './provider/AMapImageryProvider'
import BaiduImageryProvider from './provider/BaiduImageryProvider'
import GeoVisImageryProvider from './provider/GeoVisImageryProvider'
import GoogleImageryProvider from './provider/GoogleImageryProvider'
import TdtImageryProvider from './provider/TdtImageryProvider'
import TencentImageryProvider from './provider/TencentImageryProvider'

/** ImageryLayerFactory manages imagery layer factory state and operations. */
class ImageryLayerFactory {
  /**
   * Create amap imagery layer.
   * @param options Configuration options.
   * @returns A promise for the configured imagery provider.
   */
  static createAMapImageryLayer(options: Record<string, any>) {
    return Promise.resolve(new AMapImageryProvider(options))
  }

  /**
   * Create baidu imagery layer.
   * @param options Configuration options.
   * @returns A promise for the configured imagery provider.
   */
  static createBaiduImageryLayer(options: Record<string, any>) {
    return Promise.resolve(new BaiduImageryProvider(options))
  }

  /**
   * Create geoVis imagery layer.
   * @param options Configuration options.
   * @returns A promise for the configured imagery provider.
   */
  static createGeoVisImageryLayer(options: Record<string, any>) {
    return Promise.resolve(new GeoVisImageryProvider(options))
  }

  /**
   * Create google imagery layer.
   * @param options Configuration options.
   * @returns A promise for the configured imagery provider.
   */
  static createGoogleImageryLayer(options: Record<string, any>) {
    return Promise.resolve(new GoogleImageryProvider(options))
  }

  /**
   * Create tdt imagery layer.
   * @param options Configuration options.
   * @returns A promise for the configured imagery provider.
   */
  static createTdtImageryLayer(options: Record<string, any>) {
    return Promise.resolve(new TdtImageryProvider(options))
  }

  /**
   * Create tencent imagery layer.
   * @param options Configuration options.
   * @returns A promise for the configured imagery provider.
   */
  static createTencentImageryLayer(options: Record<string, any>) {
    return Promise.resolve(new TencentImageryProvider(options))
  }

  /**
   * Create arcgis imagery layer.
   * @param options Configuration options.
   * @returns A promise for the configured imagery provider.
   */
  static createArcGisImageryLayer(options: Record<string, any>) {
    return Cesium.ArcGisMapServerImageryProvider.fromUrl(options.url, options)
  }

  /**
   * Creates bing imagery layer for ImageryLayerFactory.
   * @param options Configuration options.
   * @returns A promise for the configured imagery provider.
   */
  static createBingImageryLayer(options: Record<string, any>) {
    return Cesium.BingMapsImageryProvider.fromUrl(options.url, options)
  }

  /**
   * Creates osmimagery layer for ImageryLayerFactory.
   * @param options Configuration options.
   * @returns A promise for the configured imagery provider.
   */
  static createOSMImageryLayer(options: Record<string, any>) {
    return Promise.resolve(new Cesium.OpenStreetMapImageryProvider(options))
  }

  /**
   * Create TMS imagery layer.
   * @param options Configuration options.
   * @returns A promise for the configured imagery provider.
   */
  static createTMSImageryLayer(options: Record<string, any>) {
    return Cesium.TileMapServiceImageryProvider.fromUrl(options.url, options)
  }

  /**
   * Create grid imagery layer.
   * @param options Configuration options.
   * @returns A promise for the configured imagery provider.
   */
  static createGridImageryLayer(options: Record<string, any>) {
    return Promise.resolve(new Cesium.GridImageryProvider(options))
  }

  /**
   * Create google 2d imagery layer.
   * @param options Configuration options.
   * @returns A promise for the configured imagery provider.
   */
  static createGoogle2DImageryLayer(options: Record<string, any>) {
    let provider = Cesium.Google2DImageryProvider
    return options.assetId
      ? provider.fromIonAssetId({ ...options, assetId: options.assetId })
      : provider.fromUrl(options)
  }

  /**
   * Create mapbox imagery layer.
   * @param options Configuration options.
   * @returns A promise for the configured imagery provider.
   */
  static createMapboxImageryLayer(options: Record<string, any>) {
    return Promise.resolve(
      new Cesium.MapboxImageryProvider(
        options as ConstructorParameters<typeof Cesium.MapboxImageryProvider>[0]
      )
    )
  }

  /**
   * Create mapbox style imagery layer.
   * @param options Configuration options.
   * @returns A promise for the configured imagery provider.
   */
  static createMapboxStyleImageryLayer(options: Record<string, any>) {
    return Promise.resolve(
      new Cesium.MapboxStyleImageryProvider(
        options as ConstructorParameters<
          typeof Cesium.MapboxStyleImageryProvider
        >[0]
      )
    )
  }

  /**
   * Create single tile imagery layer.
   * @param options Configuration options.
   * @returns A promise for the configured imagery provider.
   */
  static createSingleTileImageryLayer(options: Record<string, any>) {
    return Cesium.SingleTileImageryProvider.fromUrl(options.url, options)
  }

  /**
   * Create coord imagery layer.
   * @param options Configuration options.
   * @returns A promise for the configured imagery provider.
   */
  static createCoordImageryLayer(options: Record<string, any>) {
    return Promise.resolve(new Cesium.TileCoordinatesImageryProvider(options))
  }

  /**
   * Create xyz imagery layer.
   * @param options Configuration options.
   * @returns A promise for the configured imagery provider.
   */
  static createXYZImageryLayer(options: Record<string, any>) {
    return Promise.resolve(
      new Cesium.UrlTemplateImageryProvider(
        options as ConstructorParameters<
          typeof Cesium.UrlTemplateImageryProvider
        >[0]
      )
    )
  }

  /**
   * Create WMS imagery layer.
   * @param options Configuration options.
   * @returns A promise for the configured imagery provider.
   */
  static createWMSImageryLayer(options: Record<string, any>) {
    return Promise.resolve(
      new Cesium.WebMapServiceImageryProvider(
        options as ConstructorParameters<
          typeof Cesium.WebMapServiceImageryProvider
        >[0]
      )
    )
  }

  /**
   * Create WMTS imagery layer.
   * @param options Configuration options.
   * @returns A promise for the configured imagery provider.
   */
  static createWMTSImageryLayer(options: Record<string, any>) {
    return Promise.resolve(
      new Cesium.WebMapTileServiceImageryProvider(
        options as ConstructorParameters<
          typeof Cesium.WebMapTileServiceImageryProvider
        >[0]
      )
    )
  }

  /**
   * Create Imagery Layer by Type.
   * @param type Registered type identifier.
   * @param options Configuration options.
   * @returns Promise.
   */
  static createImageryLayer(type: string, options: Record<string, any>) {
    let promise = undefined
    switch (type) {
      case ImageryType.AMAP:
        promise = this.createAMapImageryLayer(options)
        break
      case ImageryType.BAIDU:
        promise = this.createBaiduImageryLayer(options)
        break
      case ImageryType.GEO_VIS:
        promise = this.createGeoVisImageryLayer(options)
        break
      case ImageryType.GOOGLE:
        promise = this.createGoogleImageryLayer(options)
        break
      case ImageryType.TDT:
        promise = this.createTdtImageryLayer(options)
        break
      case ImageryType.TENCENT:
        promise = this.createTencentImageryLayer(options)
        break
      case ImageryType.ARCGIS:
        promise = this.createArcGisImageryLayer(options)
        break
      case ImageryType.BING:
        promise = this.createBingImageryLayer(options)
        break
      case ImageryType.OSM:
        promise = this.createOSMImageryLayer(options)
        break
      case ImageryType.SINGLE_TILE:
        promise = this.createSingleTileImageryLayer(options)
        break
      case ImageryType.WMS:
        promise = this.createWMSImageryLayer(options)
        break
      case ImageryType.WMTS:
        promise = this.createWMTSImageryLayer(options)
        break
      case ImageryType.XYZ:
        promise = this.createXYZImageryLayer(options)
        break
      case ImageryType.COORD:
        promise = this.createCoordImageryLayer(options)
        break
      case ImageryType.GRID:
        promise = this.createGridImageryLayer(options)
        break
      case ImageryType.GOOGLE_2D:
        promise = this.createGoogle2DImageryLayer(options)
        break
      case ImageryType.MAPBOX:
        promise = this.createMapboxImageryLayer(options)
        break
      case ImageryType.MAPBOX_STYLE:
        promise = this.createMapboxStyleImageryLayer(options)
        break
      case ImageryType.TMS:
        promise = this.createTMSImageryLayer(options)
        break
      default:
        break
    }
    return promise
  }
}

export default ImageryLayerFactory
