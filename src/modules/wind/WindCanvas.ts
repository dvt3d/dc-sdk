/**
 * @Author : Caven Chen
 */

/** WindCanvas manages wind canvas state and operations. */
class WindCanvas {
  /** Options used by WindCanvas. */
  options: Record<string, any>

  /** Particles used by WindCanvas. */
  particles: any

  /** Ctx used by WindCanvas. */
  ctx: CanvasRenderingContext2D

  /** Animation loop used by WindCanvas. */
  animationLoop: any

  /** Starting used by WindCanvas. */
  starting: boolean = false

  /** Then used by WindCanvas. */
  _then: any

  /** Force stop used by WindCanvas. */
  forceStop: boolean = false

  /** Field used by WindCanvas. */
  field: any

  /**
   * Initializes WindCanvas.
   * @param ctx Ctx.
   */
  constructor(ctx: CanvasRenderingContext2D) {
    this.options = {}
    this.particles = []
    this.ctx = ctx
    this.animationLoop = undefined
    this.animate = this.animate.bind(this)
  }

  /**
   * Maps wind intensity to an index in the configured color scale.
   * @param m Wind speed at the sample location.
   * @param min Lower bound.
   * @param max Upper bound.
   * @param colorScale Color scale.
   * @returns An index within the supplied color scale.
   */
  _indexFor(
    m: number,
    min: number,
    max: number,
    colorScale: ArrayLike<unknown>
  ): number {
    return Math.max(
      0,
      Math.min(
        colorScale.length - 1,
        Math.round(((m - min) / (max - min)) * (colorScale.length - 1))
      )
    )
  }

  /**
   * Advances active particles through the current wind field.
   */
  _moveParticles(): void {
    if (!this.particles || !this.particles.length) {
      return
    }
    let width = this.ctx.canvas.width
    let height = this.ctx.canvas.height
    let particles = this.particles
    let maxAge = this.options.maxAge
    let velocityScale =
      typeof this.options.velocityScale === 'function'
        ? this.options.velocityScale()
        : this.options.velocityScale
    for (let i = 0; i < particles.length; i++) {
      let particle = particles[i]
      if (particle.age > maxAge) {
        particle.age = 0
        this.field.randomize(particle, width, height, this.unProject)
      }
      let x = particle.x
      let y = particle.y
      let vector = this.field.interpolatedValueAt(x, y)
      if (vector === null) {
        particle.age = maxAge
      } else {
        let xt = x + vector.u * velocityScale
        let yt = y + vector.v * velocityScale
        if (this.field.hasValueAt(xt, yt)) {
          particle.xt = xt
          particle.yt = yt
          particle.m = vector.m
        } else {
          particle.x = xt
          particle.y = yt
          particle.age = maxAge
        }
      }
      particle.age++
    }
  }

  /**
   * Draws particles for WindCanvas.
   */
  _drawParticles(): void {
    if (!this.particles || !this.particles.length) {
      return
    }
    let particles = this.particles
    let prev = this.ctx.globalCompositeOperation
    this.ctx.globalCompositeOperation = 'destination-in'
    this.ctx.fillRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height)
    this.ctx.globalCompositeOperation = prev
    this.ctx.globalAlpha = this.options.globalAlpha
    this.ctx.fillStyle = 'rgba(0, 0, 0, ' + this.options.globalAlpha + ')'
    this.ctx.lineWidth = this.options.lineWidth ? this.options.lineWidth : 1
    this.ctx.strokeStyle = this.options.colorScale
      ? this.options.colorScale
      : '#fff'
    let i = 0
    let len = particles.length
    if (this.field && len > 0) {
      let min: number
      let max: number
      if (this.options.minVelocity && this.options.maxVelocity) {
        min = this.options.minVelocity
        max = this.options.maxVelocity
      } else {
        let _a = this.field.range
        min = _a[0]
        max = _a[1]
      }
      for (; i < len; i++) {
        this[
          this.options.useCoordsDraw
            ? '_drawCoordsParticle'
            : '_drawPixelParticle'
        ](particles[i], min, max)
      }
    }
  }

  /**
   * Draws pixel particle for WindCanvas.
   * @param particle Particle.
   * @param min Lower bound.
   * @param max Upper bound.
   */
  _drawPixelParticle(particle: any, min: number, max: number): void {
    let pointPrev = [particle.x, particle.y]
    let pointNext = [particle.xt, particle.yt]
    let dx = particle.xt - particle.x
    let dy = particle.yt - particle.y
    if (dx * dx + dy * dy > 20 * 20) {
      return
    }
    if (
      pointNext &&
      pointPrev &&
      pointNext[0] &&
      pointNext[1] &&
      pointPrev[0] &&
      pointPrev[1] &&
      particle.age <= this.options.maxAge
    ) {
      this._drawStroke(pointPrev, pointNext, particle, min, max)
    }
  }

  /**
   * Draws coords particle for WindCanvas.
   * @param particle Particle.
   * @param min Lower bound.
   * @param max Upper bound.
   */
  _drawCoordsParticle(particle: any, min: number, max: number): void {
    let source = [particle.x, particle.y]
    let target = [particle.xt, particle.yt]
    if (
      target &&
      source &&
      target[0] &&
      target[1] &&
      source[0] &&
      source[1] &&
      this.intersectsCoordinate(target) &&
      particle.age <= this.options.maxAge
    ) {
      let pointPrev = this.project(source)
      let pointNext = this.project(target)
      this._drawStroke(pointPrev, pointNext, particle, min, max)
    }
  }

  /**
   * Draws stroke for WindCanvas.
   * @param pointPrev Point prev.
   * @param pointNext Point next.
   * @param particle Particle.
   * @param min Lower bound.
   * @param max Upper bound.
   */
  _drawStroke(
    pointPrev: number[],
    pointNext: number[],
    particle: any,
    min: number,
    max: number
  ): void {
    if (pointPrev && pointNext) {
      this.ctx.beginPath()
      this.ctx.moveTo(pointPrev[0], pointPrev[1])
      this.ctx.lineTo(pointNext[0], pointNext[1])
      if (typeof this.options.colorScale === 'function') {
        this.ctx.strokeStyle = this.options.colorScale(particle.m)
      } else if (Array.isArray(this.options.colorScale)) {
        let colorIdx = this._indexFor(
          particle.m,
          min,
          max,
          this.options.colorScale
        )
        this.ctx.strokeStyle = this.options.colorScale[colorIdx]
      }
      if (typeof this.options.lineWidth === 'function') {
        this.ctx.lineWidth = this.options.lineWidth(particle.m)
      }
      particle.x = particle.xt
      particle.y = particle.yt
      this.ctx.stroke()
    }
  }

  /**
   * Seeds particles and initializes path ages before animation starts.
   * @returns Particle paths initialized for the current wind field.
   */
  _prepareParticlePaths() {
    let width = this.ctx.canvas.width
    let height = this.ctx.canvas.height
    let particleCount =
      typeof this.options.paths === 'function'
        ? this.options.paths(this)
        : this.options.paths
    let particles = []
    if (!this.field) {
      return []
    }
    for (let i = 0; i < particleCount; i++) {
      particles.push(
        this.field.randomize(
          {
            age: Math.floor(Math.random() * this.options.maxAge),
          },
          width,
          height,
          this.unProject
        )
      )
    }
    return particles
  }

  /**
   * Provides project for WindCanvas.
   * @param coordinates Longitude and latitude in degrees.
   * @returns Projected canvas coordinates in pixels.
   */
  project(coordinates: number[]): number[] {
    throw new Error('project must be override')
  }

  /**
   * Provides un project for WindCanvas.
   */
  unProject(): void {
    throw new Error('unProject must be override')
  }

  /**
   * Provides intersects coordinate for WindCanvas.
   * @param coordinates Coordinates.
   * @returns Whether the supplied values satisfy the intersects coordinate test.
   */
  intersectsCoordinate(coordinates: number[]): boolean {
    throw new Error('must be override')
  }

  /**
   * Provides prerender for WindCanvas.
   */
  prerender(): void {
    if (!this.field) {
      return
    }
    this.particles = this._prepareParticlePaths()
    if (!this.starting && !this.forceStop) {
      this.starting = true
      this._then = Date.now()
      this.animate()
    }
  }

  /**
   * Paints the current particle paths to the wind canvas.
   * @returns This instance for chaining.
   */
  render(): this {
    this._moveParticles()
    this._drawParticles()
    return this
  }

  /**
   * Clears canvas for WindCanvas.
   */
  clearCanvas(): void {
    this.stop()
    this.ctx.clearRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height)
    this.forceStop = false
  }

  /**
   * Starts the wind canvas.
   */
  start(): void {
    this.starting = true
    this.forceStop = false
    this._then = Date.now()
    this.animate()
  }

  /**
   * Stops the wind canvas.
   */
  stop(): void {
    cancelAnimationFrame(this.animationLoop)
    this.starting = false
    this.forceStop = true
  }

  /**
   * Schedules the next particle update and redraw.
   */
  animate(): void {
    if (this.animationLoop) {
      cancelAnimationFrame(this.animationLoop)
    }
    this.animationLoop = requestAnimationFrame(this.animate)
    let now = Date.now()
    let delta = now - this._then
    if (delta > this.options.frameRate) {
      this._then = now - (delta % this.options.frameRate)
      this.render()
    }
  }

  /**
   * Configures data for WindCanvas.
   * @param field Field.
   * @returns This instance for chaining.
   */
  setData(field: any): this {
    this.field = field
    return this
  }

  /**
   * Configures options for WindCanvas.
   * @param options Configuration options.
   * @returns This instance for chaining.
   */
  setOptions(options: Record<string, any>): this {
    this.options = options
    if (!this.options?.maxAge && this.options?.particleAge) {
      this.options.maxAge = Number(this.options.particleAge)
    }
    if (!this.options?.paths && this.options?.particleMultiplier) {
      this.options.paths = Math.round(
        this.options.width *
          this.options.height *
          Number(this.options.particleMultiplier)
      )
    }
    return this
  }
}

export default WindCanvas
