/**
 * EditBezierCurve - Bézier editing tool
 * @Author : zishang520
 */

import type * as C from 'cesium'
import { Cesium } from '../../../libs'
import Edit from './Edit'
import { PlotEventType } from '../../event'
import { Transform } from '../../transform'

/** Handles control point changes to edit bezier curve. */
class EditBezierCurve extends Edit {
  /** Snapshot used to restore the curve when editing is canceled. */
  _originalPositions: any[]

  /** Preview curve used by EditBezierCurve. */
  _previewCurve: any

  /** Anchors used by EditBezierCurve. */
  _anchors: any

  /** Is editing used by EditBezierCurve. */
  _isEditing: boolean

  /** Drag handler used by EditBezierCurve. */
  _dragHandler: any

  /**
   * Initializes EditBezierCurve.
   * @param overlay Overlay instance.
   * @param options Configuration options.
   */
  constructor(
    overlay: import('../../overlay/vector/BezierCurve').default,
    options: Record<string, any> = {}
  ) {
    super(overlay)
    this._originalPositions = overlay.positions.map((position) =>
      position.clone()
    )
    this._options = {
      showAnchors: true,
      allowAddPoints: true,
      allowRemovePoints: true,
      minPoints: 2,
      maxPoints: 20,
      ...options,
    }

    this._previewCurve = overlay
    this._anchors = []
    this._isEditing = false
  }

  /**
   * Prepares the renderable geometry and appearance before the overlay enters its layer.
   */
  _mountedHook(): void {
    try {
      this._delegate.polyline.positions = new Cesium.CallbackProperty(() => {
        if (this._positions.length >= 2) {
          const wgs84Positions = Transform.transformCartesianArrayToWGS84Array(
            this._positions
          )
          this._previewCurve.positions = wgs84Positions
          return this._previewCurve._calculateBezierPoints()
        }
        return this._positions
      }, false)

      this._delegate.polyline.width = (this._delegate.polyline.width || 3) + 1
      this._delegate.polyline.material = Cesium.Color.ORANGE.withAlpha(0.8)

      this._layer.entities.add(this._delegate)
      this._createAnchors()
      this._setupDragHandlers()
      this._isEditing = true

      this.editTool?.fire(PlotEventType.EDIT_START, {
        overlay: this._overlay,
        positions: this._positions,
      })
    } catch (error) {
      console.error('Failed to mount EditBezierCurve:', error)
      this._cleanup()
    }
  }

  /**
   * Creates anchors for EditBezierCurve.
   */
  _createAnchors(): void {
    if (!this._options.showAnchors) return

    this._cleanupAnchors()
    this._anchors = []

    this._positions.forEach((position: C.Cartesian3, index: number) => {
      const anchor = this._layer.entities.add({
        position: position,
        point: {
          pixelSize: 10,
          color: Cesium.Color.LIME,
          outlineColor: Cesium.Color.BLACK,
          outlineWidth: 2,
          heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
        },
        label: {
          text: `C${index}`,
          font: '12pt sans-serif',
          pixelOffset: new Cesium.Cartesian2(0, -30),
          fillColor: Cesium.Color.WHITE,
          outlineColor: Cesium.Color.BLACK,
          outlineWidth: 2,
          style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        },
      })

      anchor._editIndex = index
      this._anchors.push(anchor)
    })
  }

  /**
   * Binds pointer input for dragging control points and opening their menu.
   */
  _setupDragHandlers(): void {
    if (!this.editTool || !this._viewer) return

    const viewer = this._viewer
    const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas)

    let isDragging = false
    let draggedAnchor: any = null
    let draggedIndex = -1

    handler.setInputAction(
      (click: C.ScreenSpaceEventHandler.PositionedEvent) => {
        const pickedObject = viewer.scene.pick(click.position)
        if (
          pickedObject &&
          pickedObject.id &&
          this._anchors.includes(pickedObject.id)
        ) {
          isDragging = true
          draggedAnchor = pickedObject.id
          draggedIndex = draggedAnchor._editIndex
          viewer.scene.screenSpaceCameraController.enableRotate = false
          viewer.scene.screenSpaceCameraController.enableTranslate = false
          viewer.scene.screenSpaceCameraController.enableZoom = false
        }
      },
      Cesium.ScreenSpaceEventType.LEFT_DOWN
    )

    handler.setInputAction(
      (movement: C.ScreenSpaceEventHandler.MotionEvent) => {
        if (isDragging && draggedAnchor) {
          const ray = viewer.camera.getPickRay(movement.endPosition)
          const newPosition = ray && viewer.scene.globe.pick(ray, viewer.scene)

          if (newPosition) {
            this.updateAnchorPosition(draggedIndex, newPosition)
          }
        }
      },
      Cesium.ScreenSpaceEventType.MOUSE_MOVE
    )

    handler.setInputAction(() => {
      if (isDragging) {
        isDragging = false
        draggedAnchor = null
        draggedIndex = -1
        viewer.scene.screenSpaceCameraController.enableRotate = true
        viewer.scene.screenSpaceCameraController.enableTranslate = true
        viewer.scene.screenSpaceCameraController.enableZoom = true
      }
    }, Cesium.ScreenSpaceEventType.LEFT_UP)

    handler.setInputAction(
      (click: C.ScreenSpaceEventHandler.PositionedEvent) => {
        const pickedObject = viewer.scene.pick(click.position)
        if (
          pickedObject &&
          pickedObject.id &&
          this._anchors.includes(pickedObject.id)
        ) {
          const anchorIndex = pickedObject.id._editIndex
          this._showContextMenu(click.position, anchorIndex)
        }
      },
      Cesium.ScreenSpaceEventType.RIGHT_CLICK
    )

    this._dragHandler = handler
  }

  /**
   * Displays context menu for EditBezierCurve.
   * @param position Geographic position.
   * @param anchorIndex Anchor index.
   */
  _showContextMenu(position: C.Cartesian2, anchorIndex: number): void {
    const actions = []

    if (
      this._options.allowAddPoints &&
      this._positions.length < this._options.maxPoints
    ) {
      actions.push({
        text: '在此处插入点',
        /**
         * Provides action for EditBezierCurve.
         */
        action: () => {
          const ray = this._viewer.camera.getPickRay(position)
          const newPosition =
            ray && this._viewer.scene.globe.pick(ray, this._viewer.scene)
          if (newPosition) {
            this.addControlPoint(newPosition, anchorIndex + 1)
          }
        },
      })
    }

    if (
      this._options.allowRemovePoints &&
      this._positions.length > this._options.minPoints
    ) {
      actions.push({
        text: '删除此点',
        /**
         * Provides action for EditBezierCurve.
         */
        action: () => {
          this.removeControlPoint(anchorIndex)
        },
      })
    }

    this.editTool?.fire(PlotEventType.SHOW_CONTEXT_MENU, {
      position,
      anchorIndex,
      actions,
      overlay: this._overlay,
    })
  }

  /**
   * Removes edit handles from the scene.
   */
  _cleanupAnchors(): void {
    if (this._anchors) {
      this._anchors.forEach((anchor: any) => {
        this._layer.entities.remove(anchor)
      })
      this._anchors = []
    }
  }

  /**
   * Releases temporary EditBezierCurve resources when editing ends.
   */
  _cleanup(): void {
    this._cleanupAnchors()

    if (this._dragHandler) {
      this._dragHandler.destroy()
      this._dragHandler = null
    }

    if (this.editTool && this._viewer) {
      const viewer = this._viewer
      viewer.scene.screenSpaceCameraController.enableRotate = true
      viewer.scene.screenSpaceCameraController.enableTranslate = true
      viewer.scene.screenSpaceCameraController.enableZoom = true
    }
  }

  /**
   * Updates anchor position for EditBezierCurve.
   * @param anchorIndex Anchor index.
   * @param newPosition New position.
   */
  updateAnchorPosition(
    anchorIndex: number,
    newPosition: import('cesium').Cartesian3
  ): void {
    if (anchorIndex >= 0 && anchorIndex < this._positions.length) {
      this._positions[anchorIndex] = newPosition

      if (this._anchors[anchorIndex]) {
        this._anchors[anchorIndex].position = newPosition
      }

      const wgs84Positions = Transform.transformCartesianArrayToWGS84Array(
        this._positions
      )
      this._overlay.positions = wgs84Positions

      this.editTool?.fire(PlotEventType.EDIT_ANCHOR_UPDATE, {
        overlay: this._overlay,
        anchorIndex,
        position: newPosition,
        positions: this._positions,
      })
    }
  }

  /**
   * Adds control point for EditBezierCurve.
   * @param position Geographic position.
   * @param insertIndex Insert index.
   * @returns Whether the new control point was accepted.
   */
  addControlPoint(position: C.Cartesian3, insertIndex: number = -1): boolean {
    if (this._positions.length >= this._options.maxPoints) {
      console.warn(`已达到最大控制点数量 (${this._options.maxPoints})`)
      return false
    }

    if (insertIndex === -1) {
      this._positions.push(position)
    } else {
      this._positions.splice(insertIndex, 0, position)
    }

    this._createAnchors()

    const wgs84Positions = Transform.transformCartesianArrayToWGS84Array(
      this._positions
    )
    this._overlay.positions = wgs84Positions

    this.editTool?.fire(PlotEventType.EDIT_ANCHOR_ADD, {
      overlay: this._overlay,
      position,
      insertIndex,
      positions: this._positions,
    })

    return true
  }

  /**
   * Removes control point for EditBezierCurve.
   * @param anchorIndex Anchor index.
   * @returns Whether the specified control point was removed.
   */
  removeControlPoint(anchorIndex: number): boolean {
    if (this._positions.length <= this._options.minPoints) {
      console.warn(`至少需要 ${this._options.minPoints} 个控制点`)
      return false
    }

    if (anchorIndex >= 0 && anchorIndex < this._positions.length) {
      const removedPosition = this._positions.splice(anchorIndex, 1)[0]
      this._createAnchors()

      const wgs84Positions = Transform.transformCartesianArrayToWGS84Array(
        this._positions
      )
      this._overlay.positions = wgs84Positions

      this.editTool?.fire(PlotEventType.EDIT_ANCHOR_REMOVE, {
        overlay: this._overlay,
        anchorIndex,
        removedPosition,
        positions: this._positions,
      })

      return true
    }
    return false
  }

  /**
   * Commits edited control points and ends the edit session.
   */
  finishEdit(): void {
    if (this._isEditing) {
      this._cleanup()
      this._cleanupAnchors()
      if (this._dragHandler) {
        this._dragHandler.destroy()
        this._dragHandler = null
      }
      this._isEditing = false

      this.editTool?.fire(PlotEventType.EDIT_STOP, {
        overlay: this._overlay,
        positions: this._positions,
      })
    }
  }

  /**
   * Restores the original control points and exits edit mode.
   */
  cancelEdit(): void {
    if (this._isEditing) {
      this._overlay.positions = this._originalPositions

      this._cleanup()
      this.editTool?.fire(PlotEventType.EDIT_CANCEL, {
        overlay: this._overlay,
      })
      this._isEditing = false
    }
  }

  /**
   * Retrieves edit state for EditBezierCurve.
   * @returns The current edit flag, vertices and control points.
   */
  getEditState() {
    return {
      isEditing: this._isEditing,
      positions: this._positions,
      controlPointCount: this._positions.length,
      canAddPoints: this._positions.length < this._options.maxPoints,
      canRemovePoints: this._positions.length > this._options.minPoints,
      curveType: this._overlay.curveType,
      curveLength: this._overlay.getCurveLength(),
    }
  }

  /**
   * Releases resources owned by this instance.
   */
  destroy(): void {
    this.cancelEdit()
    this._previewCurve = null
  }
}

export default EditBezierCurve
