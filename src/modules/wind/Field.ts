/**
 * @Author : Caven Chen
 */

import Vector from './Vector'

/** Field manages field state and operations. */
class Field {
  /** Grid used by Field. */
  grid: any

  /** Xmin used by Field. */
  xmin: number

  /** Xmax used by Field. */
  xmax: number

  /** Ymin used by Field. */
  ymin: number

  /** Ymax used by Field. */
  ymax: number

  /** Cols used by Field. */
  cols: number

  /** Rows used by Field. */
  rows: number

  /** Us used by Field. */
  us: number[]

  /** Vs used by Field. */
  vs: number[]

  /** Delta x used by Field. */
  deltaX: number

  /** Delta y used by Field. */
  deltaY: number

  /** Is fields used by Field. */
  isFields: boolean

  /** Is continuous used by Field. */
  isContinuous: boolean

  /** Wrapped x used by Field. */
  wrappedX: number

  /** Range used by Field. */
  range: any

  /**
   * Initializes Field.
   * @param params Event payload.
   */
  constructor(params: Record<string, any>) {
    this.grid = []
    this.xmin = params.xmin
    this.xmax = params.xmax
    this.ymin = params.ymin
    this.ymax = params.ymax
    this.cols = params.cols
    this.rows = params.rows
    this.us = params.us //
    this.vs = params.vs
    this.deltaX = params.deltaX
    this.deltaY = params.deltaY
    if (this.deltaY < 0 && this.ymin < this.ymax) {
      // eslint-disable-next-line no-console
      console.warn('[wind-core]: The data is flipY')
    } else {
      this.ymin = Math.min(params.ymax, params.ymin)
      this.ymax = Math.max(params.ymax, params.ymin)
    }
    this.isFields = true
    let cols = Math.ceil((this.xmax - this.xmin) / params.deltaX)
    let rows = Math.ceil((this.ymax - this.ymin) / params.deltaY)
    if (cols !== this.cols || rows !== this.rows) {
      // eslint-disable-next-line no-console
      console.warn('[wind-core]: The data grid not equal')
    }
    // Math.floor(ni * Δλ) >= 360;
    this.isContinuous = Math.floor(this.cols * params.deltaX) >= 360
    this.wrappedX = 'wrappedX' in params ? params.wrappedX : this.xmax > 180 // [0, 360] --> [-180, 180];
    this.grid = this.buildGrid()
    this.range = this.calculateRange()
  }

  // from https://github.com/sakitam-fdd/wind-layer/blob/95368f9433/src/windy/windy.js#L110
  /**
   * Builds grid for Field.
   * @returns Grid.
   */
  buildGrid() {
    let grid = []
    let p = 0
    let _a = this,
      rows = _a.rows,
      cols = _a.cols,
      us = _a.us,
      vs = _a.vs
    for (let j = 0; j < rows; j++) {
      let row = []
      for (let i = 0; i < cols; i++, p++) {
        let u = us[p]
        let v = vs[p]
        let valid = this.isValid(u) && this.isValid(v)
        row[i] = valid ? new Vector(u, v) : null
      }
      if (this.isContinuous) {
        row.push(row[0])
      }
      grid[j] = row
    }
    return grid
  }

  /**
   * Provides release for Field.
   */
  release(): void {
    this.grid = []
  }

  /**
   * Provides extent for Field.
   * @returns Numeric components of the extent in input order.
   */
  extent() {
    return [this.xmin, this.ymin, this.xmax, this.ymax]
  }

  /**
   * Bilinear interpolation for Vector.
   * @param x Horizontal coordinate.
   * @param y Vertical coordinate.
   * @param g00 G00.
   * @param g10 G10.
   * @param g01 G01.
   * @param g11 G11.
   * @returns The interpolated wind velocity vector.
   */
  bilinearInterpolateVector(
    x: number,
    y: number,
    g00: any,
    g10: any,
    g01: any,
    g11: any
  ) {
    let rx = 1 - x
    let ry = 1 - y
    let a = rx * ry
    let b = x * ry
    let c = rx * y
    let d = x * y
    let u = g00.u * a + g10.u * b + g01.u * c + g11.u * d
    let v = g00.v * a + g10.v * b + g01.v * c + g11.v * d
    return new Vector(u, v)
  }

  /**
   * Calculate vector value range.
   * @returns Minimum and maximum speed for valid grid samples.
   */
  calculateRange() {
    if (!this.grid || !this.grid[0]) {
      return
    }
    let rows = this.grid.length
    let cols = this.grid[0].length
    // const vectors = [];
    let min
    let max
    // @from: https://stackoverflow.com/questions/13544476/how-to-find-max-and-min-in-array-using-minimum-comparisons
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        let vec = this.grid[j][i]
        if (vec !== null) {
          let val = vec.m || vec.magnitude()
          // vectors.push();
          if (min === undefined) {
            min = val
          } else if (max === undefined) {
            max = val
            // update min max
            // 1. Pick 2 elements(a, b), compare them. (say a > b)
            min = Math.min(min, max)
            max = Math.max(min, max)
          } else {
            // 2. Update min by comparing (min, b)
            // 3. Update max by comparing (max, a)
            min = Math.min(val, min)
            max = Math.max(val, max)
          }
        }
      }
    }
    return [min, max]
  }

  /**
   * Checks for valid for Field.
   * @param x Horizontal coordinate.
   * @returns Whether the condition is satisfied.
   */
  isValid(x: number): boolean {
    return x !== null && x !== undefined
  }

  /**
   * Retrieves wrapped longitudes for Field.
   * @returns Numeric components of the wrapped longitudes in input order.
   */
  getWrappedLongitudes() {
    let xmin = this.xmin
    let xmax = this.xmax
    if (this.wrappedX) {
      if (this.isContinuous) {
        xmin = -180
        xmax = 180
      } else {
        xmax = this.xmax - 360
        xmin = this.xmin - 360
      }
    }
    return [xmin, xmax]
  }

  /**
   * Provides contains for Field.
   * @param lon Lon.
   * @param lat Latitude in degrees.
   * @returns Whether the supplied coordinates fall inside the field bounds.
   */
  contains(lon: number, lat: number): boolean {
    let _a = this.getWrappedLongitudes(),
      xmin = _a[0],
      xmax = _a[1]
    let longitudeIn = lon >= xmin && lon <= xmax
    let latitudeIn
    if (this.deltaY >= 0) {
      latitudeIn = lat >= this.ymin && lat <= this.ymax
    } else {
      latitudeIn = lat >= this.ymax && lat <= this.ymin
    }
    return longitudeIn && latitudeIn
  }

  /**
   * Provides floor mod for Field.
   * @param a A.
   * @param n N.
   * @returns The remainder after rounding the quotient down.
   */
  floorMod(a: number, n: number): number {
    return a - n * Math.floor(a / n)
  }

  /**
   * Retrieves decimal indexes for Field.
   * @param lon Lon.
   * @param lat Latitude in degrees.
   * @returns Numeric components of the decimal indexes in input order.
   */
  getDecimalIndexes(lon: number, lat: number): number[] {
    let i = this.floorMod(lon - this.xmin, 360) / this.deltaX // calculate longitude index in wrapped range [0, 360)
    let j = (this.ymax - lat) / this.deltaY // calculate latitude index in direction +90 to -90
    return [i, j]
  }

  /**
   * Nearest value at lon-lat coordinates.
   * @param lon Lon.
   * @param lat Latitude in degrees.
   * @returns The nearest valid wind vector or null.
   */
  valueAt(lon: number, lat: number) {
    if (!this.contains(lon, lat)) {
      return null
    }
    let indexes = this.getDecimalIndexes(lon, lat)
    let ii = Math.floor(indexes[0])
    let jj = Math.floor(indexes[1])
    let ci = this.clampColumnIndex(ii)
    let cj = this.clampRowIndex(jj)
    return this.valueAtIndexes(ci, cj)
  }

  /**
   * Get interpolated grid value lon-lat coordinates.
   * @param lon Lon.
   * @param lat Latitude in degrees.
   * @returns A velocity vector at the requested coordinate, if available.
   */
  interpolatedValueAt(lon: number, lat: number) {
    if (!this.contains(lon, lat)) {
      return null
    }
    let _a = this.getDecimalIndexes(lon, lat),
      i = _a[0],
      j = _a[1]
    return this.interpolatePoint(i, j)
  }

  /**
   * Checks for value at for Field.
   * @param lon Lon.
   * @param lat Latitude in degrees.
   * @returns Whether the condition is satisfied.
   */
  hasValueAt(lon: number, lat: number): boolean {
    let value = this.valueAt(lon, lat)
    return value !== null
  }

  /**
   * Provides interpolate point for Field.
   * @param i I.
   * @param j J.
   * @returns The interpolated velocity at fractional grid indices.
   */
  interpolatePoint(i: number, j: number) {
    //         1      2           After converting λ and φ to fractional grid indexes i and j, we find the
    //        fi  i   ci          four points 'G' that enclose point (i, j). These points are at the four
    //         | =1.4 |           corners specified by the floor and ceiling of i and j. For example, given
    //      ---G--|---G--- fj 8   i = 1.4 and j = 8.3, the four surrounding grid points are (1, 8), (2, 8),
    //    j ___|_ .   |           (1, 9) and (2, 9).
    //  =8.3   |      |
    //      ---G------G--- cj 9   Note that for wrapped grids, the first column is duplicated as the last
    //         |      |           column, so the index ci can be used without taking a modulo.
    let indexes = this.getFourSurroundingIndexes(i, j)
    let fi = indexes[0],
      ci = indexes[1],
      fj = indexes[2],
      cj = indexes[3]
    let values = this.getFourSurroundingValues(fi, ci, fj, cj)
    if (values) {
      let g00 = values[0],
        g10 = values[1],
        g01 = values[2],
        g11 = values[3]
      return this.bilinearInterpolateVector(i - fi, j - fj, g00, g10, g01, g11)
    }
    return null
  }

  /**
   * Check the column index is inside the field.
   * @param ii Ii.
   * @returns A column index within the grid.
   */
  clampColumnIndex(ii: number): number {
    let i = ii
    if (ii < 0) {
      i = 0
    }
    let maxCol = this.cols - 1
    if (ii > maxCol) {
      i = maxCol
    }
    return i
  }

  /**
   * Check the row index is inside the field.
   * @param jj Jj.
   * @returns A row index within the grid.
   */
  clampRowIndex(jj: number): number {
    let j = jj
    if (jj < 0) {
      j = 0
    }
    let maxRow = this.rows - 1
    if (jj > maxRow) {
      j = maxRow
    }
    return j
  }

  /**
   * From: https://github.com/IHCantabria/Leaflet.CanvasLayer.Field/blob/master/src/Field.js#L252.
   * @param i I.
   * @param j J.
   * @returns Numeric components of the four surrounding indexes in input order.
   */
  getFourSurroundingIndexes(i: number, j: number): number[] {
    let fi = Math.floor(i)
    let ci = fi + 1
    // duplicate colum to simplify interpolation logic (wrapped value)
    if (this.isContinuous && ci >= this.cols) {
      ci = 0
    }
    ci = this.clampColumnIndex(ci)
    let fj = this.clampRowIndex(Math.floor(j))
    let cj = this.clampRowIndex(fj + 1)
    return [fi, ci, fj, cj]
  }

  /**
   * From https://github.com/IHCantabria/Leaflet.CanvasLayer.Field/blob/master/src/Field.js#L277.
   * @param fi Fi.
   * @param ci Ci.
   * @param fj Fj.
   * @param cj Cj.
   * @returns Four neighboring vectors, or null if a sample is unavailable.
   */
  getFourSurroundingValues(fi: number, ci: number, fj: number, cj: number) {
    let row
    if ((row = this.grid[fj])) {
      let g00 = row[fi] // << left
      let g10 = row[ci] // right >>
      if (this.isValid(g00) && this.isValid(g10) && (row = this.grid[cj])) {
        // lower row vv
        let g01 = row[fi] // << left
        let g11 = row[ci] // right >>
        if (this.isValid(g01) && this.isValid(g11)) {
          return [g00, g10, g01, g11] // 4 values found!
        }
      }
    }
    return null
  }

  /**
   * Value for grid indexes.
   * @param i I.
   * @param j J.
   * @returns The grid vector at the given indices, if present.
   */
  valueAtIndexes(i: number, j: number) {
    return this.grid[j][i] // <-- j,i !!
  }

  /**
   * Lon-Lat for grid indexes.
   * @param i I.
   * @param j J.
   * @returns Numeric components of the lon lat at indexes in input order.
   */
  lonLatAtIndexes(i: number, j: number) {
    let lon = this.longitudeAtX(i)
    let lat = this.latitudeAtY(j)
    return [lon, lat]
  }

  /**
   * Longitude for grid-index.
   * @param i I.
   * @returns Lon.
   */
  longitudeAtX(i: number) {
    let halfXPixel = this.deltaX / 2.0
    let lon = this.xmin + halfXPixel + i * this.deltaX
    if (this.wrappedX) {
      lon = lon > 180 ? lon - 360 : lon
    }
    return lon
  }

  /**
   * Latitude for grid-index.
   * @param j J.
   * @returns Latitude of the row in degrees.
   */
  latitudeAtY(j: number): number {
    let halfYPixel = this.deltaY / 2.0
    return this.ymax - halfYPixel - j * this.deltaY
  }

  /**
   * Provides randomize for Field.
   * @param o O.
   * @param width Width.
   * @param height Height.
   * @param unproject Unproject.
   * @returns The particle with its randomized geographic position.
   */
  randomize(o: any, width: number, height: number, unproject: any) {
    if (o === void 0) {
      o = {}
    }
    let i = (Math.random() * (width || this.cols)) | 0
    let j = (Math.random() * (height || this.rows)) | 0
    let coords = unproject([i, j])
    if (coords !== null) {
      o.x = coords[0]
      o.y = coords[1]
    } else {
      o.x = this.longitudeAtX(i)
      o.y = this.latitudeAtY(j)
    }
    return o
  }

  /**
   * Check is custom field.
   * @returns Whether the condition is satisfied.
   */
  checkFields(): boolean {
    return this.isFields
  }
}

export default Field
