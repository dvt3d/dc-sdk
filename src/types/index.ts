import type { Cartesian3, Cartographic, CesiumWidget } from 'cesium'
import type Position from '../modules/position/Position'
import type Viewer from '../modules/viewer/Viewer'

/** Geographic coordinates and orientation, in degrees except for altitude. */
export interface PositionOptions {
  /** Longitude in degrees. */
  lng: number
  /** Latitude in degrees. */
  lat: number
  /** Height above the ellipsoid in meters. */
  alt?: number
  /** Heading in degrees. */
  heading?: number
  /** Pitch in degrees. */
  pitch?: number
  /** Roll in degrees. */
  roll?: number
}

/** Accepts a geographic position, comma-separated components or Cesium coordinates. */
export type PositionLike =
  Position | PositionOptions | number[] | string | Cartesian3 | Cartographic
/** An ordered path or a sequence of comma-separated points delimited by semicolons. */
export type PositionsLike = PositionLike[] | string

/** Viewer construction options passed through to Cesium and the SDK input handler. */
export type ViewerOptions = ConstructorParameters<typeof CesiumWidget>[1] & {
  /** Forward pointer input to the viewer after overlay handlers run. */
  enableEventPropagation?: boolean
  /** Pick scene objects when the pointer moves. */
  enableMouseMovePick?: boolean
  /** Track transitions between hovered scene objects. */
  enableMouseOver?: boolean
}

/** A widget or tool that can attach itself to a DC viewer. */
export interface ViewerPlugin {
  /** Attach the plugin to the supplied viewer. */
  install: (viewer: Viewer) => void
}

/** Cesium input events use numeric keys, while SDK events use strings. */
export type EventKey = string | number
/** A listener may receive multiple values from native Cesium events. */
export type EventCallback<T = any> = (event: T, ...args: any[]) => void

/** Pick results forwarded by the viewer to interactive SDK tools. */
export interface PointerInfo {
  /** Cursor location in canvas pixels. */
  windowPosition: import('cesium').Cartesian2
  /** World coordinates sampled from the depth buffer, if available. */
  position?: Cartesian3
  /** Intersection with the terrain or ellipsoid. */
  surfacePosition?: Cartesian3
  /** Object at the cursor, if a pick succeeded. */
  target?: { id?: unknown }
}

/** A single imagery provider or a group of providers shown together. */
export type BaseLayerSource =
  import('cesium').ImageryProvider | Promise<import('cesium').ImageryProvider>
export type CameraTarget = Parameters<CesiumWidget['flyTo']>[0]

/** A command shown when the user opens an overlay's context menu. */
export interface ContextMenuItem {
  /** Visible command name. */
  label: string
  /** Handler invoked when the user selects this command. */
  callback: EventCallback
  /** Optional receiver for the handler. */
  context?: unknown
}
