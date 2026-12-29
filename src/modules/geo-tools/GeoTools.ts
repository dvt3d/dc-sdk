/**
 * @Author : Caven Chen
 */

import type { PositionLike, PositionsLike } from '../../types'
import Parse from '../parse/Parse'
import { getLib } from '../../global-api/index'

/** Computes WGS84 buffers and sectors using the registered Turf library. */
class GeoTools {
  /**
   * Builds a buffer polygon around the input point.
   * @param position Geographic position.
   * @param radius Buffer or sector radius in meters.
   * @param steps Number of segments used to approximate curves.
   * @returns The exterior ring of the buffer, or an empty array if buffering fails.
   */
  static pointBuffer(
    position: PositionLike,
    radius: number,
    steps: number = 8
  ) {
    const turf = getLib('turf')
    if (!turf) {
      throw 'missing turf'
    }
    const point = turf.point(Parse.parsePointCoordToArray(position))
    const buffered = turf.buffer(point, radius, { units: 'meters', steps })
    return buffered?.geometry?.coordinates[0] || []
  }

  /**
   * Builds a buffer polygon around the input polyline.
   * @param positions Ordered vertex positions.
   * @param radius Buffer or sector radius in meters.
   * @param steps Number of segments used to approximate curves.
   * @returns The exterior ring of the buffer, or an empty array if buffering fails.
   */
  static polylineBuffer(
    positions: PositionsLike,
    radius: number,
    steps: number = 8
  ) {
    const turf = getLib('turf')
    if (!turf) {
      throw 'missing turf'
    }
    const polyline = turf.lineString(Parse.parsePolylineCoordToArray(positions))
    const buffered = turf.buffer(polyline, radius, { units: 'meters', steps })
    return buffered?.geometry?.coordinates[0] || []
  }

  /**
   * Builds a buffer polygon around the input polygon.
   * @param positions Ordered vertex positions.
   * @param radius Buffer or sector radius in meters.
   * @param steps Number of segments used to approximate curves.
   * @returns The exterior ring of the buffer, or an empty array if buffering fails.
   */
  static polygonBuffer(
    positions: PositionsLike,
    radius: number,
    steps: number = 8
  ) {
    const turf = getLib('turf')
    if (!turf) {
      throw 'missing turf'
    }
    const polygon = turf.polygon(
      Parse.parsePolygonCoordToArray(positions, true)
    )
    const buffered = turf.buffer(polygon, radius, { units: 'meters', steps })
    return buffered?.geometry?.coordinates[0] || []
  }

  /**
   * Provides sector for GeoTools.
   * @param center Geographic center.
   * @param radius Buffer or sector radius in meters.
   * @param startAngle Start angle.
   * @param endAngle End angle.
   * @param steps Number of segments used to approximate curves.
   * @returns Geographic coordinates of the sector boundary.
   */
  static sector(
    center: PositionLike,
    radius: number,
    startAngle: number,
    endAngle: number,
    steps: number = 64
  ) {
    const turf = getLib('turf')
    if (!turf) {
      throw 'missing turf'
    }
    const point = turf.point(Parse.parsePointCoordToArray(center))
    const sector = turf.sector(point, radius, startAngle, endAngle, {
      units: 'meters',
      steps,
    })
    return sector?.geometry?.coordinates[0] || []
  }

  /**
   * Transforms polyline scale for GeoTools.
   * @param positions Ordered vertex positions.
   * @param factor Factor.
   * @returns Line vertices scaled relative to the supplied center.
   */
  static transformPolylineScale(positions: PositionsLike, factor: number) {
    const turf = getLib('turf')
    if (!turf) {
      throw 'missing turf'
    }
    const polyline = turf.lineString(Parse.parsePolylineCoordToArray(positions))
    const scaledPolyline = turf.transformScale(polyline, factor)
    return scaledPolyline?.geometry?.coordinates || []
  }

  /**
   * Transforms polygon scale for GeoTools.
   * @param positions Ordered vertex positions.
   * @param factor Factor.
   * @returns Polygon vertices scaled relative to the supplied center.
   */
  static transformPolygonScale(positions: PositionsLike, factor: number) {
    const turf = getLib('turf')
    if (!turf) {
      throw 'missing turf'
    }
    const polygon = turf.polygon(
      Parse.parsePolygonCoordToArray(positions, true)
    )
    const scaledPolygon = turf.transformScale(polygon, factor)
    return scaledPolygon?.geometry?.coordinates[0] || []
  }

  /**
   * Transforms polyline rotate for GeoTools.
   * @param positions Ordered vertex positions.
   * @param angle Rotation angle.
   * @returns Line vertices after rotation around the supplied center.
   */
  static transformPolylineRotate(positions: PositionsLike, angle: number) {
    const turf = getLib('turf')
    if (!turf) {
      throw 'missing turf'
    }
    const polyline = turf.lineString(Parse.parsePolylineCoordToArray(positions))
    const rotatedPolyline = turf.transformRotate(polyline, angle)
    return rotatedPolyline?.geometry?.coordinates || []
  }

  /**
   * Transforms polygon rotate for GeoTools.
   * @param positions Ordered vertex positions.
   * @param angle Rotation angle.
   * @returns Polygon vertices after rotation around the supplied center.
   */
  static transformPolygonRotate(positions: PositionsLike, angle: number) {
    const turf = getLib('turf')
    if (!turf) {
      throw 'missing turf'
    }
    const polygon = turf.polygon(
      Parse.parsePolygonCoordToArray(positions, true)
    )
    const rotatedPolyline = turf.transformRotate(polygon, angle)
    return rotatedPolyline?.geometry?.coordinates[0] || []
  }
}

export default GeoTools
