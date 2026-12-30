import assert from 'node:assert/strict'
import test from 'node:test'
import { Cartesian2, Cesium3DTileFeature } from 'cesium'
import {
  MouseEvent,
  MouseEventType as types,
  Point,
  VectorLayer,
  ViewerEvent,
} from '../dist/index.js'

/**
 * Connects real SDK events and Cesium entities to a controllable canvas.
 * @param t Node test context for cleanup and spies.
 * @returns Input dispatcher, scene and two overlapping points.
 */
function setup(t) {
  const canvas = Object.assign(new EventTarget(), {
    disableRootEvents: true,
    onwheel: null,
    style: { cursor: 'crosshair' },
    offsetWidth: 200,
    offsetHeight: 100,
    getBoundingClientRect: t.mock.fn(() => ({ width: 100, height: 50 })),
  })
  const layers = [new VectorLayer('front'), new VectorLayer('back')]
  const [a, b] = layers.map((layer) => new Point([0, 0]).addTo(layer))
  const front = { id: a.delegate }
  const back = { id: b.delegate, instanceId: 7 }
  const scene = {
    camera: { pickEllipsoid: () => undefined },
    pick: t.mock.fn(() => front),
    drillPick: () => [front, {}, back, { ...back }],
  }
  const viewerEvent = new ViewerEvent()
  const getLayers = t.mock.fn(() => layers)
  const mouse = new MouseEvent(
    { canvas, scene, viewerEvent, getLayers },
    {
      enableMouseMovePick: true,
      enableMouseOver: true,
    }
  )
  t.after(() => mouse.destroy())
  const move = (x) =>
    mouse.fire(types.MOUSE_MOVE, { endPosition: new Cartesian2(x, 1) })
  const click = () =>
    mouse.fire(types.CLICK, { position: new Cartesian2(1, 2) })
  return {
    a,
    b,
    back,
    layers,
    scene,
    canvas,
    viewerEvent,
    getLayers,
    mouse,
    move,
    click,
  }
}

test('drilled clicks keep their target and propagate once per overlay', (t) => {
  const { a, b, back, layers, viewerEvent, mouse, click, canvas } = setup(t)
  a.allowDrillPicking = true
  const calls = []
  a.on(types.CLICK, () => calls.push('a'))
  b.on(types.CLICK, (e) => {
    assert.equal(e.target, back)
    assert.equal(e.instanceId, 7)
    assert.equal(e.overlay, b)
    assert.equal(e.layer, layers[1])
    assert.deepEqual(e.windowPosition, new Cartesian2(2, 4))
    calls.push('b')
  })
  layers.forEach((layer) => layer.on(types.CLICK, () => calls.push(layer.id)))
  viewerEvent.on(types.CLICK, () => calls.push('viewer'))
  click()
  assert.equal(canvas.getBoundingClientRect.mock.callCount(), 1)
  assert.deepEqual(calls, ['a', 'b'])
  mouse.enableEventPropagation = true
  calls.length = 0
  click()
  assert.deepEqual(calls, ['a', 'b', 'back', 'front', 'viewer'])
})

test('hover follows distinct hits and exits at the last sampled pixel', (t) => {
  const { a, b, move, canvas, scene, mouse } = setup(t)
  a.allowDrillPicking = true
  const calls = []
  for (const [point, name] of [
    [a, 'a'],
    [b, 'b'],
  ]) {
    point.on(types.MOUSE_OVER, (e) =>
      calls.push([name, 'in', e.windowPosition.x])
    )
    point.on(types.MOUSE_OUT, (e) =>
      calls.push([name, 'out', e.windowPosition.x])
    )
  }
  move(1)
  move(2)
  scene.drillPick = () => []
  move(3)
  canvas.dispatchEvent(new Event('mouseleave'))
  assert.equal(canvas.style.cursor, 'crosshair')
  assert.deepEqual(calls, [
    ['a', 'in', 2],
    ['b', 'in', 2],
    ['b', 'out', 4],
    ['a', 'out', 6],
  ])
  calls.length = 0
  move(4)
  mouse.enableMouseOver = false
  mouse.enableMouseOver = true
  move(5)
  scene.pick = () => undefined
  move(6)
  move(7)
  assert.deepEqual(calls, [
    ['a', 'in', 8],
    ['a', 'in', 10],
    ['a', 'out', 10],
  ])
  mouse.enableMouseMovePick = false
  assert.equal(canvas.style.cursor, 'crosshair')
  mouse.destroy()
  assert.ok(mouse._handler.isDestroyed())
})

test('tile properties are isolated and preserve application attributes', (t) => {
  const { a, scene, click } = setup(t)
  a.attr = { name: 'site' }
  let data = { name: 'first', height: 10, code: 1 }
  scene.pick = () =>
    Object.create(Cesium3DTileFeature.prototype, {
      tileset: { value: a.delegate },
      getPropertyIds: { value: () => Object.keys(data) },
      getProperty: { value: (key) => data[key] },
    })
  const snapshots = []
  a.on(types.CLICK, (e) => snapshots.push(e.featureProperties))
  click()
  assert.deepEqual(a.attr, { name: 'site', height: 10, code: 1 })
  a.attr.code = 2
  data = { name: 'second' }
  click()
  assert.deepEqual(a.attr, { name: 'site', code: 2 })
  assert.deepEqual(snapshots, [{ name: 'first', height: 10, code: 1 }, data])
})

test('wheel and unpicked movement skip layer scans and tolerate a hidden canvas', (t) => {
  const { mouse, move, canvas, viewerEvent, getLayers, scene } = setup(t)
  mouse.enableMouseMovePick = false
  canvas.getBoundingClientRect = () => ({ width: 0, height: 0 })
  const calls = []
  viewerEvent.on(types.MOUSE_MOVE, (e) => calls.push(e.windowPosition))
  viewerEvent.on(types.WHEEL, (e) => calls.push(e.movement))
  move(3)
  mouse.fire(types.WHEEL, 42)
  assert.deepEqual(calls, [new Cartesian2(3, 1), 42])
  assert.equal(getLayers.mock.callCount(), 0)
  assert.equal(scene.pick.mock.callCount(), 0)
})
