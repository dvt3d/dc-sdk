/**
 * @Author : Caven Chen
 */

import type Position from '../position/Position'
import type * as C from 'cesium'
import type Viewer from '../viewer/Viewer'
import type { PositionsLike, EventCallback, PositionLike } from '../../types'
import { Cesium } from '../../libs'
import { TrackEvent, TrackEventType } from '../event'
import State from '../state/State'
import Parse from '../parse/Parse'
import { Util } from '../utils'
import { Transform } from '../transform'
import { heading, distance } from '../math'
import TrackViewMode from './TrackViewMode'

const DEF_OPTS = {
  clampToGround: false,
  clampToTileset: false,
  interpolationType: 'Linear',
  interpolationDegree: 2,
  endDelayTime: 0.5,
  headingOffset: 0,
}

const DEF_PATH_STYLE = {
  width: 2,
  material: Cesium.Color.ORANGE,
  clampToGround: true,
  depthFailMaterial: Cesium.Color.ORANGE.withAlpha(0.8),
}

/** Track manages track state and operations. */
class Track {
  /** Unique identifier assigned when the instance is created. */
  _id: string

  /** Application-defined identifier used for lookups. */
  _bid: string | undefined

  /** Geographic positions normalized to WGS84. */
  _positions: Position[]

  /** Length of the playback interval in seconds. */
  _duration: number

  /** Callback used by Track. */
  _callback: any

  /** Configuration applied to the current session. */
  _options: Record<string, any>

  /** Controller used by Track. */
  _controller?: import('./TrackController').default

  /** Sampled position used by Track. */
  _sampledPosition: any

  /** Velocity orientation used by Track. */
  _velocityOrientation: any

  /** Viewed used by Track. */
  _viewed: boolean

  /** Underlying object used to render or control this instance. */
  _delegate: any

  /** Path positions used by Track. */
  _pathPositions: any

  /** Path used by Track. */
  _path: any

  /** Position index used by Track. */
  _positionIndex: number

  /** Time line used by Track. */
  _timeLine: C.JulianDate[]

  /** Simulation time at the beginning of the interval. */
  _startTime: C.JulianDate | undefined

  /** Simulation time at the end of the interval. */
  _endTime: C.JulianDate | undefined

  /** Track event used by Track. */
  _trackEvent: TrackEvent

  /** Current lifecycle state. */
  _state: string | undefined

  /**
   * Initializes Track with its Cesium Entity instance.
   * @param positions Ordered vertex positions.
   * @param duration Duration.
   * @param callback Callback to invoke.
   * @param options Configuration options.
   */
  constructor(
    positions: PositionsLike,
    duration: number,
    callback: EventCallback,
    options: Record<string, any>
  ) {
    this._id = Util.uuid()
    this._bid = undefined
    this._positions = Parse.parsePositions(positions)
    this._duration = duration || 20
    this._callback = callback
    this._options = {
      ...DEF_OPTS,
      ...options,
    }
    this._controller = undefined
    this._sampledPosition = undefined
    this._velocityOrientation = undefined
    this._viewed = false
    this._delegate = new Cesium.Entity()
    this._pathPositions = []
    this._path = new Cesium.Entity({
      show: false,
      polyline: {
        positions: new Cesium.CallbackProperty(() => {
          return this._pathPositions
        }, false),
      },
    })
    this._positionIndex = 0
    this._timeLine = []
    this._startTime = undefined
    this._endTime = undefined
    this._trackEvent = new TrackEvent()
    this._trackEvent.on(TrackEventType.POST_RENDER, this._onPostRender, this)
    this._trackEvent.on(TrackEventType.ADD, this._onAdd, this)
    this._trackEvent.on(TrackEventType.REMOVE, this._onRemove, this)
    this._trackEvent.on(
      TrackEventType.RESET_TIME_LINE,
      this._resetTimeLine,
      this
    )
    this._state = State.INITIALIZED
  }

  /**
   * Returns the current distance for this track.
   * @returns Current distance.
   */
  get currentDistance(): string {
    return distance(Parse.parsePositions(this._pathPositions))
  }

  /**
   * Returns the current position for this track.
   * @returns Current position.
   */
  get currentPosition(): Position {
    const [pos] = this._pathPositions.slice(-1)
    return Parse.parsePosition(pos)
  }

  /**
   * Returns the all distance for this track.
   * @returns All distance.
   */
  get allDistance(): string {
    return distance(this._positions)
  }

  /**
   * Returns the track id for this track.
   * @returns Track id.
   */
  get trackId(): string {
    return this._id
  }

  /**
   * Updates the application identifier for this track.
   * @param id Application identifier.
   */
  set id(id: string) {
    this._bid = id
  }

  /**
   * Returns the application identifier for this track.
   * @returns Application identifier.
   */
  get id(): string | undefined {
    return this._bid
  }

  /**
   * Updates the ordered vertex positions for this track.
   * @param positions Ordered vertex positions.
   */
  set positions(positions: PositionsLike) {
    this._positions = Parse.parsePositions(positions)
    this._resetTimeLine({})
  }

  /**
   * Returns the ordered vertex positions for this track.
   * @returns Ordered vertex positions.
   */
  get positions(): Position[] {
    return this._positions
  }

  /**
   * Updates the duration for this track.
   * @param duration Duration.
   */
  set duration(duration: number) {
    this._duration = duration
    this._resetTimeLine({})
  }

  /**
   * Returns the duration for this track.
   * @returns Duration.
   */
  get duration(): number {
    return this._duration
  }

  /**
   * Updates the start time for this track.
   * @param startTime Start time.
   */
  set startTime(startTime: any) {
    if (startTime instanceof Date) {
      this._startTime = Cesium.JulianDate.fromDate(startTime)
    } else {
      this._startTime = startTime
    }
    this._resetTimeLine({})
  }

  /**
   * Returns the start time for this track.
   * @returns Start time.
   */
  get startTime(): C.JulianDate | undefined {
    return this._startTime
  }

  /**
   * Updates the viewed for this track.
   * @param viewed Viewed.
   */
  set viewed(viewed: boolean) {
    this._viewed = viewed
  }

  /**
   * Returns the viewed for this track.
   * @returns Viewed.
   */
  get viewed(): boolean {
    return this._viewed
  }

  /**
   * Returns the track event for this track.
   * @returns Track event.
   */
  get trackEvent(): TrackEvent {
    return this._trackEvent
  }

  /**
   * Returns the current lifecycle state for this track.
   * @returns Current lifecycle state.
   */
  get state(): string | undefined {
    return this._state
  }

  /**
   * Attaches the underlying objects to their parent and updates the lifecycle state.
   * @param controller Controller.
   * @returns False when the operation stops before completion.
   */
  _onAdd(controller: import('./TrackController').default) {
    if (!controller) {
      return false
    }
    this._controller = controller
    this._controller.delegate.add(this._delegate)
    this._controller.delegate.add(this._path)
    !this._startTime && (this._startTime = Cesium.JulianDate.now())
    this._state = State.ADDED
  }

  /**
   * Detaches the underlying objects and updates the lifecycle state.
   * @returns False when the operation stops before completion.
   */
  _onRemove() {
    if (!this._controller) {
      return false
    }
    this._controller.delegate.remove(this._delegate)
    this._controller.delegate.remove(this._path)
    this._viewed = false
    this._startTime = undefined
    this._state = State.REMOVED
  }

  /**
   * Synchronizes the display with the scene after a frame is rendered.
   * @param event Viewer and tracking options for the rendered frame.
   * @returns False when processing stops early, otherwise undefined.
   */
  _onPostRender({
    viewer,
    viewOption,
  }: {
    viewer: Viewer
    viewOption: Record<string, any>
  }) {
    if (!this._startTime || !this._endTime) {
      return false
    }
    let now = Cesium.JulianDate.now()
    if (Cesium.JulianDate.lessThanOrEquals(now, this._endTime)) {
      let p = this._sampledPosition.getValue(now)
      if (!p) {
        return false
      }
      this._pathPositions.push(p)
      if (this._options.clampToTileset) {
        this._delegate.position = viewer.scene.clampToHeight(p, [
          this._delegate,
        ])
      } else {
        this._delegate.position = p
      }
      let orientation = this._velocityOrientation.getValue(now)
      if (orientation) {
        let quaternion = Cesium.Quaternion.fromHeadingPitchRoll(
          new Cesium.HeadingPitchRoll(
            Cesium.Math.toRadians(this._options.headingOffset || 0),
            0,
            0
          ),
          new Cesium.Quaternion()
        )
        this._delegate.orientation = Cesium.Quaternion.multiply(
          orientation,
          quaternion,
          new Cesium.Quaternion()
        )
      }
      let time = this._timeLine[this._positionIndex]
      if (time) {
        let timeDiff = Cesium.JulianDate.secondsDifference(now, time)
        if (timeDiff >= 0 && timeDiff <= 1) {
          let position = this._positions[this._positionIndex] || undefined
          if (position && orientation) {
            let mat = Cesium.Matrix3.fromQuaternion(orientation)
            let mat4 = Cesium.Matrix4.fromRotationTranslation(mat, p)
            let hpr = Cesium.Transforms.fixedFrameToHeadingPitchRoll(mat4)
            position.heading = Cesium.Math.toDegrees(hpr.heading)
            position.pitch = Cesium.Math.toDegrees(hpr.pitch)
            position.roll = Cesium.Math.toDegrees(hpr.roll)
          }
          this._callback &&
            this._callback(
              position,
              this._positionIndex + 1 === this._positions.length
            )
          this._positionIndex++
          if (
            this._options.loop &&
            this._positionIndex === this._positions.length
          ) {
            this._restart()
          }
        }
      }
    }
    this._setCameraView(viewer, viewOption)
  }

  /**
   * Provides restart for Track.
   */
  _restart(): void {
    this._startTime = Cesium.JulianDate.now()
    this._resetTimeLine({})
  }

  /**
   * Sets camera position.
   * @param viewer Owning viewer.
   * @param viewOption View option.
   * @returns False when the operation stops before completion.
   */
  _setCameraView(viewer: Viewer, viewOption: Record<string, any>) {
    if (!this._viewed) {
      return false
    }
    let now = Cesium.JulianDate.now()
    if (Cesium.JulianDate.greaterThan(now, this._endTime!)) {
      viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY)
      viewer.delegate.trackedEntity &&
        (viewer.delegate.trackedEntity = undefined)
      this._viewed = false
    } else {
      let p = this._sampledPosition.getValue(now)
      let next_p = this._sampledPosition.getValue(
        Cesium.JulianDate.addSeconds(now, 1 / 60, new Cesium.JulianDate())
      )
      if (p && next_p) {
        if (
          viewOption?.mode === TrackViewMode.TRACKED &&
          viewer.delegate?.trackedEntity?.id !== this._delegate?.id
        ) {
          viewer.delegate.trackedEntity = this._delegate
        } else if (viewOption?.mode === TrackViewMode.FP) {
          viewer.camera.lookAt(
            p,
            new Cesium.HeadingPitchRange(
              heading(p, next_p),
              Cesium.Math.toRadians(viewOption?.pitch || 0),
              viewOption?.range || 10
            )
          )
        } else if (viewOption?.mode === TrackViewMode.TP) {
          viewer.camera.lookAt(
            p,
            new Cesium.HeadingPitchRange(
              0,
              Cesium.Math.toRadians(viewOption?.pitch || -90),
              viewOption?.range || 1000
            )
          )
        }
      }
    }
  }

  /**
   * Resets time line for Track.
   * @param params Event payload.
   * @returns False when processing stops early, otherwise undefined.
   */
  _resetTimeLine(params: Record<string, any>) {
    if (!this._startTime || !this._duration || !this._positions?.length) {
      return false
    }
    let interval = 0
    if (!params?.stopTime && !params?.duration) {
      let v = Number(distance(this._positions)) / this._duration
      this._timeLine = this._positions.map(
        (item: any, index: number, arr: any) => {
          if (index !== 0) {
            interval += Number(distance([arr[index - 1], item])) / v
          }
          return Cesium.JulianDate.addSeconds(
            this._startTime!,
            interval,
            new Cesium.JulianDate()
          )
        }
      )
      this._pathPositions = []
      this._positionIndex = 0
    } else if (params?.stopTime && params?.duration) {
      this._duration += params.duration
      this._timeLine = this._timeLine.map((item: any) =>
        Cesium.JulianDate.addSeconds(
          item,
          params.duration,
          new Cesium.JulianDate()
        )
      )
    }

    this._sampledPosition = new Cesium.SampledPositionProperty()
    this._sampledPosition.addSamples(
      this._timeLine,
      Transform.transformWGS84ArrayToCartesianArray(this._positions)
    )
    this._sampledPosition.forwardExtrapolationType =
      Cesium.ExtrapolationType.HOLD
    /// setInterpolationOptions
    if (this._options.interpolationType === 'Hermite') {
      this._sampledPosition.setInterpolationOptions({
        interpolationDegree: this._options.interpolationDegree || 2,
        interpolationAlgorithm: Cesium.HermitePolynomialApproximation,
      })
    } else if (this._options.interpolationType === 'Linear') {
      this._sampledPosition.setInterpolationOptions({
        interpolationDegree: this._options.interpolationDegree || 1,
        interpolationAlgorithm: Cesium.LinearApproximation,
      })
    } else if (this._options.interpolationType === 'Lagrange') {
      this._sampledPosition.setInterpolationOptions({
        interpolationDegree: this._options.interpolationDegree || 5,
        interpolationAlgorithm: Cesium.LagrangePolynomialApproximation,
      })
    }

    this._velocityOrientation = new Cesium.VelocityOrientationProperty(
      this._sampledPosition
    )

    this._endTime = Cesium.JulianDate.addSeconds(
      this._timeLine[this._timeLine.length - 1],
      this._options.endDelayTime,
      new Cesium.JulianDate()
    )
  }

  /**
   * Adds Position.
   * @param position Geographic position.
   * @param duration Duration.
   * @returns This instance for chaining.
   */
  addPosition(position: PositionLike, duration: number): this {
    this._positions.push(Parse.parsePosition(position))
    this._duration += duration
    this._resetTimeLine({})
    return this
  }

  /**
   * Sets model.
   * @param modelPath Model path.
   * @param style Rendering options.
   * @returns This instance for chaining.
   */
  setModel(modelPath: string, style: Record<string, any>): this {
    this._delegate.model = {
      ...style,
      uri: modelPath,
      heightReference: this._options.clampToGround
        ? Cesium.HeightReference.CLAMP_TO_GROUND
        : Cesium.HeightReference.NONE,
    }
    return this
  }

  /**
   * Sets billboard.
   * @param icon Image source.
   * @param style Rendering options.
   * @returns This instance for chaining.
   */
  setBillboard(
    icon: string | HTMLCanvasElement | HTMLImageElement,
    style: Record<string, any>
  ): this {
    this._delegate.billboard = {
      ...style,
      image: icon,
      heightReference: this._options.clampToGround
        ? Cesium.HeightReference.CLAMP_TO_GROUND
        : Cesium.HeightReference.NONE,
    }
    return this
  }

  /**
   * Configures the text and appearance of the attached label.
   * @param text Text displayed by the label.
   * @param style Rendering options.
   * @returns This instance for chaining.
   */
  setLabel(text: string, style: Record<string, any>): this {
    this._delegate.label = {
      ...style,
      text: text,
      heightReference: this._options.clampToGround
        ? Cesium.HeightReference.CLAMP_TO_GROUND
        : Cesium.HeightReference.NONE,
    }
    return this
  }

  /**
   * Configures path for Track.
   * @param visible Visible.
   * @param style Rendering options.
   * @returns This instance for chaining.
   */
  setPath(visible: boolean, style: Record<string, any> = {}): this {
    this._path.show = !!visible
    Util.merge(this._path.polyline, DEF_PATH_STYLE, style)
    return this
  }
}

export default Track
