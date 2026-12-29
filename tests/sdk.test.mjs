import assert from 'node:assert/strict'
import test from 'node:test'
import { GpxDataSource, Model, PrimitiveCollection } from 'cesium'
import {
  Event,
  GpxLayer,
  TilesetLayer,
  Math as GeoMath,
  ModelCollectionPrimitive,
  Overlay,
  Point,
  Position,
  VectorLayer,
  VERSION,
} from '../dist/index.js'
import { readFile } from 'node:fs/promises'

test('the browser bundle includes the original Cesium script verbatim', async () => {
  const cesium = await readFile('node_modules/cesium/Build/Cesium/Cesium.js')
  const bundle = await readFile('dist/dc.min.js')
  assert.ok(bundle.includes(cesium))
  const pkg = JSON.parse(await readFile('package.json', 'utf8'))
  assert.equal(VERSION, pkg.version)
})

test('positions round-trip with orientation and accept both JSON formats', () => {
  const point = new Position(116.4, 39.9, 12, 34, -15, 2)
  assert.deepEqual(
    Position.deserialize(point.serialize()).toArray(),
    point.toArray()
  )
  assert.deepEqual(
    Position.deserialize('{"lng":0,"lat":-5,"alt":100}').toArray(),
    [0, -5, 100, 0, 0, 0]
  )
  assert.equal(Position.deserialize('{"_lng":-10}').lng, -10)
})

test('once preserves receiver and arguments across recursive dispatch', () => {
  const events = new Event({ MOVE: 'move' })
  events._registerEvent()
  const context = { calls: 0 }
  events.once(
    'move',
    function (...args) {
      assert.equal(this, context)
      this.calls++
      assert.deepEqual(args, [1, 2])
      events.fire('move')
    },
    context
  )
  events.getEvent('move').raiseEvent(1, 2)
  events.fire('move')
  assert.equal(context.calls, 1)
  assert.equal(events.getEvent('move').numberOfListeners, 0)
})

test('point style survives removal and attachment to another vector layer', () => {
  const a = new VectorLayer('a')
  const b = new VectorLayer('b')
  const style = Object.freeze({ pixelSize: 12, position: [1, 2] })
  const point = new Point([0, 12]).setStyle(style).addTo(a)
  assert.equal(point.position.lng, 0)
  assert.equal(a.getOverlays().length, 1)
  point.remove()
  point.addTo(b)
  assert.equal(a.getOverlays().length, 0)
  assert.equal(b.getOverlays()[0], point)
  assert.equal(point.delegate.point.pixelSize.getValue(), 12)
  point.remove()
})

test('late primitive resolution uses only the current owner', async (t) => {
  const overlay = new Overlay()
  const a = { delegate: new PrimitiveCollection() }
  const b = { delegate: new PrimitiveCollection() }
  const loaded = Promise.withResolvers()
  overlay._delegate = loaded.promise
  overlay._onAdd(a)
  overlay._onRemove()
  overlay._onAdd(b)
  const primitive = { destroy: t.mock.fn() }
  loaded.resolve(primitive)
  await loaded.promise
  assert.equal(a.delegate.length, 0)
  assert.equal(b.delegate.length, 1)
  overlay._onRemove()
  await loaded.promise
  assert.equal(b.delegate.length, 0)
  assert.equal(primitive.destroy.mock.callCount(), 1)
})

test('model indices follow input order and removed collections discard late loads', async (t) => {
  const pending = []
  t.mock.method(Model, 'fromGltfAsync', () => {
    const item = Promise.withResolvers()
    pending.push(item)
    return item.promise
  })
  const layer = { delegate: new PrimitiveCollection() }
  const overlay = new ModelCollectionPrimitive(
    [
      [0, 0],
      [1, 2],
    ],
    'model.glb'
  )
  overlay._onAdd(layer)
  const first = { destroy: t.mock.fn() }
  const second = { destroy: t.mock.fn() }
  pending[1].resolve(second)
  pending[0].resolve(first)
  await overlay.readyPromise
  assert.equal(overlay.getModelInstance(0), first)
  assert.equal(overlay.getModelInstance(1), second)
  overlay.positions = [[3, 4]]
  assert.equal(first.destroy.mock.callCount(), 1)
  overlay._onRemove()
  const late = { destroy: t.mock.fn() }
  pending[2].resolve(late)
  await overlay.readyPromise
  assert.equal(late.destroy.mock.callCount(), 1)
})

test('clear discards pending overlays and allows new entities', async () => {
  const layer = new TilesetLayer('pending')
  const overlay = new Overlay()
  const pending = Promise.withResolvers()
  overlay._delegate = pending.promise
  overlay.addTo(layer)
  layer.clear()
  pending.resolve({})
  await pending.promise
  assert.equal(overlay._layer, undefined)
  assert.equal(layer.delegate.length, 0)
  assert.equal(layer.getOverlay('constructor'), undefined)
  const markers = new VectorLayer('places')
  const point = new Point([0, 1]).addTo(markers)
  markers.clear()
  assert.equal(point._layer, undefined)
  point.addTo(markers)
  assert.equal(markers.delegate.entities.values.length, 1)
})

test('GPX layers pass the source and options to the GPX loader', async (t) => {
  const source = {}
  const load = t.mock.method(GpxDataSource, 'load', async () => source)
  const options = { clampToGround: true }
  const layer = new GpxLayer('tracks', 'track.gpx', options)
  assert.equal(await layer.delegate, source)
  assert.deepEqual(load.mock.calls[0].arguments, ['track.gpx', options])
})

test('math exports include Cesium utilities and expand both axes consistently', () => {
  assert.equal(GeoMath.toRadians(180), Math.PI)
  const extent = GeoMath.bounds(
    [
      { lng: 10, lat: 20 },
      { lng: 30, lat: 30 },
    ],
    0.1
  )
  assert.deepEqual(extent, { west: 8, east: 32, south: 19, north: 31 })
  const position = { lng: 10, lat: 20, alt: 5 }
  const arc = GeoMath.parabola(position, position, 200)
  assert.equal(arc.length, 51)
  assert.ok(arc.flat().every(Number.isFinite))
  assert.deepEqual(arc[25], [10, 20, 200])
  assert.deepEqual(arc[50], [10, 20, 5])
})
