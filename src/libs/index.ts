/**
 * @Author : Caven Chen
 */

import * as Engine from 'cesium'
import Supercluster from 'supercluster'

// Cesium exposes renderer internals at runtime but omits them from its public types.
interface EngineExtensions {
  Material: Record<`${string}Type`, string> & {
    _materialCache: { addMaterial: (type: string, definition: object) => void }
  }
  Property: {
    equals: (left: unknown, right: unknown) => boolean
    getValueOrUndefined: (property: unknown, time: Engine.JulianDate) => any
  }
  createPropertyDescriptor: (key: string) => PropertyDescriptor
  buildModuleUrl: { setBaseUrl: (url: string) => void }
  EllipseGeometryLibrary: {
    computeEllipsePositions: (
      options: object,
      fill: boolean,
      edge: boolean
    ) => any
  }
  ShaderSource: any
  ShaderProgram: any
  BufferUsage: any
  CubeMap: any
  RenderState: any
  VertexArray: any
  loadCubeMap: any
  EllipsoidalOccluder: any
}

const Cesium = Engine as typeof Engine & EngineExtensions

export { Cesium, Supercluster }
