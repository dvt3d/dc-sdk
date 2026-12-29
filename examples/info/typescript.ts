/// <reference path="../../dist/types/index.d.ts" />

// Vite transpiles this example. The browser bundle provides the DC namespace.
DC.config.baseUrl = '/libs/dc-sdk/resources/'
const options: DC.ViewerOptions = { baseLayer: false }
const viewer = new DC.Viewer('viewer-container', options)
const layer = new DC.VectorLayer('places').addTo(viewer)
const locationWgs84: DC.PositionLike = { lng: 116.4, lat: 39.9 }
const marker: DC.Point = new DC.Point(locationWgs84)
  .setStyle({ pixelSize: 14, color: DC.Color.ORANGE })
  .addTo(layer)

viewer.flyToPosition([116.4, 39.9, 1000000, 0, -90])
window.addEventListener('pagehide', (event) => {
  if (event.persisted) return
  marker.remove()
  viewer.destroy()
})
