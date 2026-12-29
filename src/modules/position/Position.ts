/**
 * @Author : Caven Chen
 */

import type { PositionOptions } from '../../types'
import { Cesium } from '../../libs'
import { Transform } from '../transform'

/** Stores longitude, latitude, altitude and orientation in WGS84. */
class Position {
  /** Longitude in degrees. */
  _lng: number

  /** Latitude in degrees. */
  _lat: number

  /** Height above the ellipsoid in meters. */
  _alt: number

  /** Heading in degrees. */
  _heading: number

  /** Pitch in degrees. */
  _pitch: number

  /** Roll in degrees. */
  _roll: number

  /**
   * Initializes Position.
   * @param lng Longitude in degrees.
   * @param lat Latitude in degrees.
   * @param alt Altitude in meters.
   * @param heading Heading in degrees.
   * @param pitch Pitch in degrees.
   * @param roll Roll in degrees.
   */
  constructor(
    lng?: number,
    lat?: number,
    alt?: number,
    heading?: number,
    pitch?: number,
    roll?: number
  ) {
    this._lng = Number(lng) || 0
    this._lat = Number(lat) || 0
    this._alt = Number(alt) || 0
    this._heading = Number(heading) || 0
    this._pitch = Number(pitch) || 0
    this._roll = Number(roll) || 0
  }

  /**
   * Updates the longitude in degrees for this position.
   * @param lng Longitude in degrees.
   */
  set lng(lng: number) {
    this._lng = +lng
  }

  /**
   * Returns the longitude in degrees for this position.
   * @returns Longitude in degrees.
   */
  get lng(): number {
    return this._lng
  }

  /**
   * Updates the latitude in degrees for this position.
   * @param lat Latitude in degrees.
   */
  set lat(lat: number) {
    this._lat = +lat
  }

  /**
   * Returns the latitude in degrees for this position.
   * @returns Latitude in degrees.
   */
  get lat(): number {
    return this._lat
  }

  /**
   * Updates the altitude in meters for this position.
   * @param alt Altitude in meters.
   */
  set alt(alt: number) {
    this._alt = +alt
  }

  /**
   * Returns the altitude in meters for this position.
   * @returns Altitude in meters.
   */
  get alt(): number {
    return this._alt
  }

  /**
   * Updates the heading for this position.
   * @param heading Heading in degrees.
   */
  set heading(heading: number) {
    this._heading = +heading
  }

  /**
   * Returns the heading for this position.
   * @returns Heading in degrees.
   */
  get heading(): number {
    return this._heading
  }

  /**
   * Updates the pitch for this position.
   * @param pitch Pitch in degrees.
   */
  set pitch(pitch: number) {
    this._pitch = +pitch
  }

  /**
   * Returns the pitch for this position.
   * @returns Pitch in degrees.
   */
  get pitch(): number {
    return this._pitch
  }

  /**
   * Updates the roll for this position.
   * @param roll Roll in degrees.
   */
  set roll(roll: number) {
    this._roll = +roll
  }

  /**
   * Returns the roll for this position.
   * @returns Roll in degrees.
   */
  get roll(): number {
    return this._roll
  }

  /**
   * Encodes the coordinates and orientation as JSON.
   * @returns JSON with the six legacy underscore-prefixed keys.
   */
  serialize(): string {
    return JSON.stringify(this.clone())
  }

  /**
   * Calculates the straight-line distance in Earth-fixed coordinates.
   * @returns Distance in meters.
   * @param target Target of the operation.
   */
  distance(target: Position): number {
    if (!target || !(target instanceof Position)) {
      return 0
    }
    return Cesium.Cartesian3.distance(
      Transform.transformWGS84ToCartesian(this),
      Transform.transformWGS84ToCartesian(target)
    )
  }

  /**
   * Creates an independent copy of the coordinates and orientation.
   * @returns Position.
   */
  clone(): Position {
    let position = new Position()
    position.lng = this.lng || 0
    position.lat = this.lat || 0
    position.alt = this.alt || 0
    position.heading = this.heading || 0
    position.pitch = this.pitch || 0
    position.roll = this.roll || 0
    return position
  }

  /**
   * Creates an independent copy of the position.
   * @deprecated
   * @returns An independent copy of the coordinates and orientation.
   */
  copy(): Position {
    return this.clone()
  }

  /**
   * Exports longitude, latitude, altitude, heading, pitch and roll in order.
   * @returns Longitude, latitude, altitude, heading, pitch and roll in that order.
   */
  toArray(): number[] {
    return [this.lng, this.lat, this.alt, this.heading, this.pitch, this.roll]
  }

  /**
   * Formats all six position components as comma-separated values.
   * @returns Comma-separated coordinate and orientation values.
   */
  toString(): string {
    return `${this.lng},${this.lat},${this.alt},${this.heading},${this.pitch},${this.roll}`
  }

  /**
   * Exports the coordinates and orientation as named properties.
   * @returns Named coordinates and orientation values.
   */
  toObject() {
    return {
      lng: this.lng,
      lat: this.lat,
      alt: this.alt,
      heading: this.heading,
      pitch: this.pitch,
      roll: this.roll,
    }
  }

  /**
   * Builds a position from an ordered list of coordinate and orientation values.
   * @param arr Input array.
   * @returns Position.
   */
  static fromArray(arr: (number | string)[]): Position {
    let position = new Position()
    if (Array.isArray(arr)) {
      position.lng = Number(arr[0]) || 0
      position.lat = Number(arr[1]) || 0
      position.alt = Number(arr[2]) || 0
      position.heading = Number(arr[3]) || 0
      position.pitch = Number(arr[4]) || 0
      position.roll = Number(arr[5]) || 0
    }
    return position
  }

  /**
   * Parses a comma-separated position with optional altitude and orientation.
   * @param str Input string.
   * @returns Position.
   */
  static fromString(str: string): Position {
    let position = new Position()
    if (str && typeof str === 'string') {
      let arr = str.split(',')
      position = this.fromArray(arr)
    }
    return position
  }

  /**
   * Builds a position from named coordinate and orientation fields.
   * @param obj Input object.
   * @returns A new position with missing optional fields set to zero.
   */
  static fromObject(obj: PositionOptions): Position {
    return new Position(
      obj.lng,
      obj.lat,
      obj.alt,
      obj.heading,
      obj.pitch,
      obj.roll
    )
  }

  /**
   * Restores coordinates and orientation from serialized JSON.
   * @param valStr JSON with public or legacy underscore-prefixed keys.
   * @returns Position.
   */
  static deserialize(valStr: string): Position {
    let position = new Position()
    let obj = JSON.parse(valStr)
    if (obj) {
      position.lng = obj.lng ?? obj._lng ?? 0
      position.lat = obj.lat ?? obj._lat ?? 0
      position.alt = obj.alt ?? obj._alt ?? 0
      position.heading = obj.heading ?? obj._heading ?? 0
      position.pitch = obj.pitch ?? obj._pitch ?? 0
      position.roll = obj.roll ?? obj._roll ?? 0
    }
    return position
  }
}

export default Position
