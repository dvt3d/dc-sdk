import {
  Math as GeoMath,
  Billboard,
  MouseEvent,
  Point,
  Position,
  VectorLayer,
  Viewer,
} from '../dist/types'
import type { PositionLike, ViewerOptions } from '../dist/types'

const options: ViewerOptions = { baseLayer: false, enableMouseMovePick: true }
const viewer = new Viewer('map', options)
const layer: VectorLayer = new VectorLayer('places').addTo(viewer)
const coordinates: PositionLike = { lng: 116.4, lat: 39.9, alt: 10 }
const point: Point = new Point(coordinates)
  .setStyle({ pixelSize: 10 })
  .addTo(layer)
const location: Position = point.position
const billboard = new Billboard(location, 'pin.png')
billboard.size = [24, 32]
billboard.addTo(layer)
const globalPoint: DC.Point = point
globalPoint.remove()
const mouse = new MouseEvent(viewer, {
  enableMouseOver: true,
  enableMouseMovePick: true,
})
mouse.destroy()
// @ts-expect-error Movement picking requires a boolean.
new MouseEvent(viewer, { enableMouseMovePick: 'true' })
viewer.destroy()

// @ts-expect-error Longitude must be numeric.
new Point({ lng: 'east', lat: 40 })
// @ts-expect-error Pixel size is numeric or a Cesium property.
point.setStyle({ pixelSize: 'large' })
// @ts-expect-error Billboard dimensions must be an array.
billboard.size = 32

const bounds = GeoMath.bounds([location, { lng: 100, lat: 40 }], 0.1)
GeoMath.toRadians(bounds.west)
// @ts-expect-error The second endpoint must be a valid geographic coordinate.
GeoMath.heading(location, false)
