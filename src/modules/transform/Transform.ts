/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import type Viewer from '../viewer/Viewer'
import type { PositionOptions } from '../../types'
import { Cesium } from '../../libs'
import Position from '../position/Position'

const WMP = new Cesium.WebMercatorProjection()

/** Converts between geographic, Cartesian, projected and screen coordinates. */
class Transform {
  /**
   * Transforms Cartesian To WGS84.
   * @param cartesian Cartesian coordinates.
   * @returns Longitude and latitude in WGS84 degrees with altitude in meters.
   */
  static transformCartesianToWGS84(cartesian?: C.Cartesian3): Position {
    if (cartesian) {
      let cartographic =
        Cesium.Ellipsoid.WGS84.cartesianToCartographic(cartesian)
      return new Position(
        Cesium.Math.toDegrees(cartographic?.longitude || 0),
        Cesium.Math.toDegrees(cartographic?.latitude || 0),
        cartographic.height || 0
      )
    }
    return new Position(0, 0)
  }

  /**
   * Transforms Cartographic To WGS84.
   * @param cartographic Cartographic coordinates.
   * @returns Longitude and latitude in WGS84 degrees with altitude in meters.
   */
  static transformCartographicToWGS84(cartographic: C.Cartographic): Position {
    if (cartographic) {
      return new Position(
        Cesium.Math.toDegrees(cartographic?.longitude || 0),
        Cesium.Math.toDegrees(cartographic?.latitude || 0),
        cartographic.height || 0
      )
    }
    return new Position(0, 0)
  }

  /**
   * Transforms WGS84 To Cartesian.
   * @param position Geographic position.
   * @returns The Earth-fixed position in meters.
   */
  static transformWGS84ToCartesian(position: PositionOptions) {
    return position
      ? Cesium.Cartesian3.fromDegrees(
          position.lng,
          position.lat,
          position.alt,
          Cesium.Ellipsoid.WGS84
        )
      : Cesium.Cartesian3.ZERO
  }

  /**
   * Transforms WGS84 To Cartographic.
   * @param position Geographic position.
   * @returns Longitude and latitude in radians and height in meters.
   */
  static transformWGS84ToCartographic(position: PositionOptions) {
    return position
      ? Cesium.Cartographic.fromDegrees(
          position.lng,
          position.lat,
          position.alt
        )
      : Cesium.Cartographic.ZERO
  }

  /**
   * Transforms Cartesian Array To WGS84 Array.
   * @param cartesianArr Cartesian arr.
   * @returns WGS84 positions in the same order as the input.
   */
  static transformCartesianArrayToWGS84Array(
    cartesianArr: C.Cartesian3[]
  ): Position[] {
    return cartesianArr
      ? cartesianArr.map((item: any) => this.transformCartesianToWGS84(item))
      : []
  }

  /**
   * Transforms WGS84 Array To Cartesian Array.
   * @param WGS84Arr Wgs84 arr.
   * @returns Earth-fixed coordinates in the same order as the input.
   */
  static transformWGS84ArrayToCartesianArray(WGS84Arr: PositionOptions[]) {
    return WGS84Arr
      ? WGS84Arr.map((item: any) => this.transformWGS84ToCartesian(item))
      : []
  }

  /**
   * Transforms WGS84 To Mercator.
   * @param position Geographic position.
   * @returns Projected coordinates in meters, retaining height.
   */
  static transformWGS84ToMercator(position: PositionOptions): Position {
    let mp = WMP.project(
      Cesium.Cartographic.fromDegrees(position.lng, position.lat, position.alt)
    )
    return new Position(mp.x, mp.y, mp.z)
  }

  /**
   * Transforms Mercator To WGS84.
   * @param position Geographic position.
   * @returns Longitude and latitude in WGS84 degrees with altitude in meters.
   */
  static transformMercatorToWGS84(position: PositionOptions): Position {
    let mp = WMP.unproject(
      new Cesium.Cartesian3(position.lng, position.lat, position.alt)
    )
    return new Position(
      Cesium.Math.toDegrees(mp.longitude),
      Cesium.Math.toDegrees(mp.latitude),
      mp.height
    )
  }

  /**
   * Transforms Window To WGS84.
   * @param position Geographic position.
   * @param viewer Owning viewer.
   * @returns The geographic position at the given screen pixel.
   */
  static transformWindowToWGS84(
    position: C.Cartesian2,
    viewer: Viewer
  ): Position {
    let scene = viewer.scene
    let cartesian
    if (scene.mode === Cesium.SceneMode.SCENE3D) {
      let ray = scene.camera.getPickRay(position)
      cartesian = ray && scene.globe.pick(ray, scene)
    } else {
      cartesian = scene.camera.pickEllipsoid(position, Cesium.Ellipsoid.WGS84)
    }
    return this.transformCartesianToWGS84(cartesian)
  }

  /**
   * Transforms WGS84 To Window.
   * @param position Geographic position.
   * @param viewer Owning viewer.
   * @returns Canvas coordinates in pixels, or undefined if projection fails.
   */
  static transformWGS84ToWindow(position: PositionOptions, viewer: Viewer) {
    let scene = viewer.scene
    return Cesium.SceneTransforms.worldToWindowCoordinates(
      scene,
      this.transformWGS84ToCartesian(position)
    )
  }
}

export default Transform
