/**
 * @Author : Caven Chen
 */

/** Represents horizontal wind velocity and its magnitude. */
class Vector {
  /** Eastward velocity. */
  u: number

  /** Northward velocity. */
  v: number

  /** Wind speed. */
  m: number

  /**
   * Initializes Vector.
   * @param u Eastward velocity.
   * @param v Northward velocity.
   */
  constructor(u: number, v: number) {
    this.u = u
    this.v = v
    this.m = this.magnitude()
  }

  /**
   * Computes speed from the orthogonal velocity components.
   * @returns The Euclidean length of the velocity vector.
   */
  magnitude(): number {
    return Math.sqrt(this.u * this.u + this.v * this.v)
  }

  /**
   * Angle in degrees (0 to 360º) --> Towards.
   * @returns In degrees.
   */
  directionTo(): number {
    let verticalAngle = Math.atan2(this.u, this.v)
    let inDegrees = verticalAngle * (180.0 / Math.PI)
    if (inDegrees < 0) {
      inDegrees += 360.0
    }
    return inDegrees
  }

  /**
   * Angle in degrees (0 to 360º) From x-->.
   * @returns The incoming wind direction in degrees, clockwise from north.
   */
  directionFrom(): number {
    let a = this.directionTo()
    return (a + 180.0) % 360.0
  }
}

export default Vector
