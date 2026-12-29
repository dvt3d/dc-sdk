/**
 * @Author : Caven Chen
 */

import { Cesium } from '../../libs'
import TerrainType from './TerrainType'

/** TerrainFactory manages terrain factory state and operations. */
class TerrainFactory {
  /**
   * Creates ellipsoid terrain for TerrainFactory.
   * @param options Configuration options.
   * @returns A promise for the terrain provider once metadata is available.
   */
  static createEllipsoidTerrain(options: Record<string, any>) {
    return Promise.resolve(new Cesium.EllipsoidTerrainProvider(options))
  }

  /**
   * Create url terrain.
   * @param options Configuration options.
   * @returns A promise for the terrain provider once metadata is available.
   */
  static createUrlTerrain(options: Record<string, any>) {
    return Cesium.CesiumTerrainProvider.fromUrl(options.url, options)
  }

  /**
   * Create google terrain.
   * @param options Configuration options.
   * @returns A promise for the terrain provider once metadata is available.
   */
  static createGoogleTerrain(options: Record<string, any>) {
    return Cesium.GoogleEarthEnterpriseMetadata.fromUrl(options.url).then(
      (metadata) =>
        Cesium.GoogleEarthEnterpriseTerrainProvider.fromMetadata(
          metadata,
          options
        )
    )
  }

  /**
   * Create arcgis terrain.
   * @param options Configuration options.
   * @returns A promise for the terrain provider once metadata is available.
   */
  static createArcgisTerrain(options: Record<string, any>) {
    return Cesium.ArcGISTiledElevationTerrainProvider.fromUrl(
      options.url,
      options
    )
  }

  /**
   * Create vr terrain.
   * @param options Configuration options.
   * @returns A promise for the terrain provider once metadata is available.
   */
  static createVRTerrain(options: Record<string, any>) {
    return Cesium.VRTheWorldTerrainProvider.fromUrl(options.url, options)
  }

  /**
   * Create Terrain.
   * @param type Registered type identifier.
   * @param options Configuration options.
   * @returns Promise.
   */
  static createTerrain(type: string, options: Record<string, any>) {
    let promise = undefined
    switch (type) {
      case TerrainType.NONE:
        promise = this.createEllipsoidTerrain(options)
        break
      case TerrainType.XYZ:
        promise = this.createUrlTerrain(options)
        break
      case TerrainType.GOOGLE:
        promise = this.createGoogleTerrain(options)
        break
      case TerrainType.ARCGIS:
        promise = this.createArcgisTerrain(options)
        break
      case TerrainType.VR:
        promise = this.createVRTerrain(options)
        break
      default:
        break
    }
    return promise
  }
}

export default TerrainFactory
