/**
 * @Author : Caven Chen
 */

import type Viewer from '../viewer/Viewer'
import { Cesium } from '../../libs'

/** KeyboardRoaming manages keyboard roaming state and operations. */
class KeyboardRoaming {
  /** Viewer that owns the current session. */
  _viewer!: Viewer

  /** Whether this feature is active. */
  _enable: boolean

  /** Move rate used by KeyboardRoaming. */
  _moveRate: number

  /** Rotate rate used by KeyboardRoaming. */
  _rotateRate: number

  /** Flags used by KeyboardRoaming. */
  _flags: any

  /**
   * Initializes KeyboardRoaming.
   * @param viewer Owning viewer.
   */
  constructor(viewer: Viewer) {
    this._viewer = viewer
    this._enable = false
    this._moveRate = 100.0
    this._rotateRate = 0.01
    this._flags = {
      moveForward: false,
      moveBackward: false,
      moveUp: false,
      moveDown: false,
      moveLeft: false,
      moveRight: false,
      turnLeft: false,
      turnRight: false,
    }
  }

  /**
   * Updates the enabled state for this keyboard roaming.
   * @param enable Enabled state.
   */
  set enable(enable: boolean) {
    if (this._enable === enable) {
      return
    }
    if (this._viewer.scene.mode !== Cesium.SceneMode.SCENE3D) {
      return
    }
    this._enable = enable
    this._enable ? this._bindEvent() : this._unbindEvent()
  }

  /**
   * Returns the enabled state for this keyboard roaming.
   * @returns Enabled state.
   */
  get enable(): boolean {
    return this._enable
  }

  /**
   * Updates the move rate for this keyboard roaming.
   * @param moveRate Move rate.
   */
  set moveRate(moveRate: number) {
    this._moveRate = moveRate
  }

  /**
   * Returns the move rate for this keyboard roaming.
   * @returns Move rate.
   */
  get moveRate(): number {
    return this._moveRate
  }

  /**
   * Updates the rotate rate for this keyboard roaming.
   * @param rotateRate Rotate rate.
   */
  set rotateRate(rotateRate: number) {
    this._rotateRate = rotateRate
  }

  /**
   * Returns the rotate rate for this keyboard roaming.
   * @returns Rotate rate.
   */
  get rotateRate(): number {
    return this._rotateRate
  }

  /**
   * Subscribes to the input and scene events required while active.
   */
  _bindEvent(): void {
    let canvas = this._viewer.scene.canvas
    canvas.setAttribute('tabindex', '0')
    canvas.addEventListener('click', this._onClick.bind(this), false)
    this._viewer.clock.onTick.addEventListener(this._onTick, this)
    document.addEventListener('keydown', this._onKeydown.bind(this), false)
    document.addEventListener('keyup', this._onKeyup.bind(this), false)
  }

  /**
   * Detaches the listeners installed for the active session.
   */
  _unbindEvent(): void {
    Object.keys(this._flags).forEach((key) => {
      this._flags[key] = false
    })
    let canvas = this._viewer.scene.canvas
    canvas.removeAttribute('tabindex')
    canvas.removeEventListener('click', this._onClick, false)
    this._viewer.clock.onTick.removeEventListener(this._onTick, this)
    document.removeEventListener('keydown', this._onKeydown, false)
    document.removeEventListener('keyup', this._onKeyup, false)
  }

  /**
   * Retrieves flag for key code for KeyboardRoaming.
   * @param e Event dispatched by the active input handler.
   * @returns Flag.
   */
  _getFlagForKeyCode(e: any) {
    let flag = undefined
    switch (e.keyCode) {
      case 'W'.charCodeAt(0):
      case 38:
        if (e.shiftKey) {
          flag = 'moveUp'
        } else {
          flag = 'moveForward'
        }
        break
      case 'S'.charCodeAt(0):
      case 40:
        if (e.shiftKey) {
          flag = 'moveDown'
        } else {
          flag = 'moveBackward'
        }
        break
      case 'A'.charCodeAt(0):
      case 37:
        flag = 'moveLeft'
        break
      case 'D'.charCodeAt(0):
      case 39:
        flag = 'moveRight'
        break
      case 'Q'.charCodeAt(0):
        flag = 'turnLeft'
        break
      case 'E'.charCodeAt(0):
        flag = 'turnRight'
        break
      default:
        break
    }
    return flag
  }

  /**
   * Handles click events for KeyboardRoaming.
   */
  _onClick(): void {
    let canvas = this._viewer.scene.canvas
    canvas.focus()
  }

  /**
   * Handles keydown events for KeyboardRoaming.
   * @param e Event dispatched by the active input handler.
   */
  _onKeydown(e: any): void {
    let flag = this._getFlagForKeyCode(e)
    if (flag) {
      this._flags[flag] = true
    }
  }

  /**
   * Handles keyup events for KeyboardRoaming.
   * @param e Event dispatched by the active input handler.
   */
  _onKeyup(e: any): void {
    Object.keys(this._flags).forEach((key) => {
      this._flags[key] = false
    })
  }

  /**
   * Handles tick events for KeyboardRoaming.
   */
  _onTick(): void {
    let camera = this._viewer.scene.camera
    let cameraHeight =
      this._viewer.scene.globe.ellipsoid.cartesianToCartographic(
        camera.position
      ).height
    let moveRate = cameraHeight / this._moveRate
    let axis = Cesium.Cartesian3.clone(camera.position, new Cesium.Cartesian3())
    this._flags.moveForward && camera.moveForward(moveRate)
    this._flags.moveBackward && camera.moveBackward(moveRate)
    this._flags.moveUp && camera.moveUp(moveRate)
    this._flags.moveDown && camera.moveDown(moveRate)
    this._flags.moveLeft && camera.moveLeft(moveRate)
    this._flags.moveRight && camera.moveRight(moveRate)
    this._flags.turnLeft && camera.rotate(axis, -this._rotateRate)
    this._flags.turnRight && camera.rotate(axis, this._rotateRate)
  }
}

export default KeyboardRoaming
