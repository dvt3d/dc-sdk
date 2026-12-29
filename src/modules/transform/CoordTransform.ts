/**
 * @Author : Caven Chen
 */

const BD_FACTOR = (3.14159265358979324 * 3000.0) / 180.0
const PI = 3.1415926535897932384626
const RADIUS = 6378245.0
const EE = 0.00669342162296594323

/** CoordTransform manages coord transform state and operations. */
class CoordTransform {
  /**
   * BD-09 To GCJ-02.
   * @param lng Longitude in degrees.
   * @param lat Latitude in degrees.
   * @returns Converted longitude and latitude in GCJ02 degrees.
   */
  static BD09ToGCJ02(lng: number, lat: number): number[] {
    let x = +lng - 0.0065
    let y = +lat - 0.006
    let z = Math.sqrt(x * x + y * y) - 0.00002 * Math.sin(y * BD_FACTOR)
    let theta = Math.atan2(y, x) - 0.000003 * Math.cos(x * BD_FACTOR)
    let gg_lng = z * Math.cos(theta)
    let gg_lat = z * Math.sin(theta)
    return [gg_lng, gg_lat]
  }

  /**
   * GCJ-02 To BD-09.
   * @param lng Longitude in degrees.
   * @param lat Latitude in degrees.
   * @returns Converted longitude and latitude in BD09 degrees.
   */
  static GCJ02ToBD09(lng: number, lat: number): number[] {
    lat = +lat
    lng = +lng
    let z =
      Math.sqrt(lng * lng + lat * lat) + 0.00002 * Math.sin(lat * BD_FACTOR)
    let theta = Math.atan2(lat, lng) + 0.000003 * Math.cos(lng * BD_FACTOR)
    let bd_lng = z * Math.cos(theta) + 0.0065
    let bd_lat = z * Math.sin(theta) + 0.006
    return [bd_lng, bd_lat]
  }

  /**
   * WGS-84 To GCJ-02.
   * @param lng Longitude in degrees.
   * @param lat Latitude in degrees.
   * @returns Converted longitude and latitude in GCJ02 degrees.
   */
  static WGS84ToGCJ02(lng: number, lat: number): number[] {
    lat = +lat
    lng = +lng
    if (this.out_of_china(lng, lat)) {
      return [lng, lat]
    } else {
      let d = this.delta(lng, lat)
      return [lng + d[0], lat + d[1]]
    }
  }

  /**
   * GCJ-02 To WGS-84.
   * @param lng Longitude in degrees.
   * @param lat Latitude in degrees.
   * @returns Longitude and latitude in WGS84 degrees with altitude in meters.
   */
  static GCJ02ToWGS84(lng: number, lat: number): number[] {
    lat = +lat
    lng = +lng
    if (this.out_of_china(lng, lat)) {
      return [lng, lat]
    } else {
      let out = [lng, lat]

      let gcj02_point = this.WGS84ToGCJ02(lng, lat)
      let dlng = gcj02_point[0] - lng
      let dlat = gcj02_point[1] - lat
      do {
        gcj02_point = this.WGS84ToGCJ02((out[0] -= dlng), (out[1] -= dlat))
        dlng = gcj02_point[0] - lng
        dlat = gcj02_point[1] - lat
      } while (Math.abs(dlng) > 1e-7 || Math.abs(dlat) > 1e-7)

      return out
    }
  }

  /**
   * Provides delta for CoordTransform.
   * @param lng Longitude in degrees.
   * @param lat Latitude in degrees.
   * @returns Numeric components of the delta in input order.
   */
  static delta(lng: number, lat: number): number[] {
    let dLng = this.transformLng(lng - 105, lat - 35)
    let dLat = this.transformLat(lng - 105, lat - 35)
    const radLat = (lat / 180) * PI
    let magic = Math.sin(radLat)
    magic = 1 - EE * magic * magic
    const sqrtMagic = Math.sqrt(magic)
    dLng = (dLng * 180) / ((RADIUS / sqrtMagic) * Math.cos(radLat) * PI)
    dLat = (dLat * 180) / (((RADIUS * (1 - EE)) / (magic * sqrtMagic)) * PI)
    return [dLng, dLat]
  }

  /**
   * Transforms lng for CoordTransform.
   * @param lng Longitude in degrees.
   * @param lat Latitude in degrees.
   * @returns Ret.
   */
  static transformLng(lng: number, lat: number): number {
    lat = +lat
    lng = +lng
    let ret =
      300.0 +
      lng +
      2.0 * lat +
      0.1 * lng * lng +
      0.1 * lng * lat +
      0.1 * Math.sqrt(Math.abs(lng))
    ret +=
      ((20.0 * Math.sin(6.0 * lng * PI) + 20.0 * Math.sin(2.0 * lng * PI)) *
        2.0) /
      3.0
    ret +=
      ((20.0 * Math.sin(lng * PI) + 40.0 * Math.sin((lng / 3.0) * PI)) * 2.0) /
      3.0
    ret +=
      ((150.0 * Math.sin((lng / 12.0) * PI) +
        300.0 * Math.sin((lng / 30.0) * PI)) *
        2.0) /
      3.0
    return ret
  }

  /**
   * Transforms lat for CoordTransform.
   * @param lng Longitude in degrees.
   * @param lat Latitude in degrees.
   * @returns Ret.
   */
  static transformLat(lng: number, lat: number): number {
    lat = +lat
    lng = +lng
    let ret =
      -100.0 +
      2.0 * lng +
      3.0 * lat +
      0.2 * lat * lat +
      0.1 * lng * lat +
      0.2 * Math.sqrt(Math.abs(lng))
    ret +=
      ((20.0 * Math.sin(6.0 * lng * PI) + 20.0 * Math.sin(2.0 * lng * PI)) *
        2.0) /
      3.0
    ret +=
      ((20.0 * Math.sin(lat * PI) + 40.0 * Math.sin((lat / 3.0) * PI)) * 2.0) /
      3.0
    ret +=
      ((160.0 * Math.sin((lat / 12.0) * PI) +
        320 * Math.sin((lat * PI) / 30.0)) *
        2.0) /
      3.0
    return ret
  }

  /**
   * Checks whether the location falls outside the GCJ-02 conversion bounds.
   * @param lng Longitude in degrees.
   * @param lat Latitude in degrees.
   * @returns Whether the point lies outside the conversion bounds.
   */
  static out_of_china(lng: number, lat: number): boolean {
    lat = +lat
    lng = +lng
    return !(lng > 73.66 && lng < 135.05 && lat > 3.86 && lat < 53.55)
  }
}

export default CoordTransform
