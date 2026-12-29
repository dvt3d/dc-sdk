/**
 * @Author : Caven Chen
 */

import type Viewer from '../viewer/Viewer'
import { getLib } from '../../global-api/lib-utils'
import { Layer } from '../layer'
import State from '../state/State'
import { registerGLMap } from './GLMap'

/** Adds chart layer data to the scene. */
class ChartLayer extends Layer {
  /** Option used by ChartLayer. */
  _option: any

  /** Chart used by ChartLayer. */
  _chart: any

  /**
   * Initializes ChartLayer.
   * @param id Application identifier.
   * @param option Option.
   */
  constructor(id: string, option: Record<string, any>) {
    if (!getLib('echarts')) {
      throw new Error('miss the echarts lib')
    }
    super(id)
    this._option = option
    this._delegate = undefined
    this._chart = undefined
  }

  /**
   * Updates the visibility flag for this chart layer.
   * @param show Visibility flag.
   */
  set show(show: boolean) {
    this._show = show
    this._delegate.style.visibility = show ? 'visible' : 'hidden'
  }

  /**
   * Returns the visibility flag for this chart layer.
   * @returns Visibility flag.
   */
  get show(): boolean {
    return this._show
  }

  /**
   * Creates chart element for ChartLayer.
   * @returns El.
   */
  _createChartElement() {
    let canvas = this._viewer.scene.canvas
    let el = document.createElement('div')
    el.setAttribute('id', this._id)
    el.setAttribute('data-layer-type', 'chart-layer')
    el.style.cssText = `position:absolute; top:0; left:0; width: ${canvas.clientWidth}px; height: ${canvas.clientHeight}px;pointer-events:none;`
    this._viewer.layerContainer.appendChild(el)
    return el
  }

  /**
   * Attaches the underlying objects to their parent and updates the lifecycle state.
   * @param viewer Owning viewer.
   */
  _onAdd(viewer: Viewer): void {
    const echarts = getLib('echarts')
    registerGLMap(echarts)
    this._viewer = viewer
    this._viewer.canvas.setAttribute('tabIndex', '0')
    this._delegate = this._createChartElement()
    this._chart = echarts.init(this._delegate)
    Object(this._chart.getZr()).viewer = viewer
    this._option &&
      this._chart.setOption({ ...this._option, GLMap: {}, animation: false })
    this._state = State.ADDED
  }

  /**
   * Detaches the underlying objects and updates the lifecycle state.
   */
  _onRemove(): void {
    if (this._delegate && this._viewer) {
      this._chart.dispose()
      this._viewer.layerContainer.removeChild(this._delegate)
      this._state = State.REMOVED
    }
  }

  /**
   * Configures option for ChartLayer.
   * @param option Option.
   * @returns This instance for chaining.
   */
  setOption(option: Record<string, any> = {}): this {
    this._option = option
    if (this._chart) {
      this._chart.setOption({ ...option, GLMap: {}, animation: false })
    }
    return this
  }

  /**
   * Clears the chart layer.
   * @returns This instance for chaining.
   */
  clear(): this {
    this._chart.clear()
    return this
  }

  /**
   * Resizes the chart layer.
   * @returns This instance for chaining.
   */
  resize(): this {
    this._chart.resize()
    return this
  }
}

export default ChartLayer
