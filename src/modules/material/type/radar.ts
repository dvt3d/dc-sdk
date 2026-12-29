/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import { Cesium } from '../../../libs'
import RadarLineMaterial from '../shader/radar/RadarLineMaterial.glsl'
import RadarSweepMaterial from '../shader/radar/RadarSweepMaterial.glsl'
import RadarWaveMaterial from '../shader/radar/RadarWaveMaterial.glsl'
import RadarOuterMaterial from '../shader/radar/RadarOuterMaterial.glsl'

/**
 * RadarLine
 * @type {string}
 */
Cesium.Material.RadarLineType = 'RadarLine'
Cesium.Material._materialCache.addMaterial(Cesium.Material.RadarLineType, {
  fabric: {
    type: Cesium.Material.RadarLineType,
    uniforms: {
      color: new Cesium.Color(1.0, 0.0, 0.0, 0.7),
      speed: 3.0,
    },
    source: RadarLineMaterial,
  },
  /**
   * Indicates whether Cesium should render the material with alpha blending.
   * @param material Material whose uniforms are being evaluated.
   * @returns Whether alpha blending is enabled.
   */
  translucent: function (material: C.Material) {
    return true
  },
})

/**
 * RadarSweep
 * @type {string}
 */
Cesium.Material.RadarSweepType = 'RadarSweep'
Cesium.Material._materialCache.addMaterial(Cesium.Material.RadarSweepType, {
  fabric: {
    type: Cesium.Material.RadarSweepType,
    uniforms: {
      color: new Cesium.Color(1.0, 0.0, 0.0, 0.7),
      speed: 3.0,
    },
    source: RadarSweepMaterial,
  },
  /**
   * Indicates whether Cesium should render the material with alpha blending.
   * @param material Material whose uniforms are being evaluated.
   * @returns Whether alpha blending is enabled.
   */
  translucent: function (material: C.Material) {
    return true
  },
})

/**
 * RadarWave
 * @type {string}
 */
Cesium.Material.RadarWaveType = 'RadarWave'
Cesium.Material._materialCache.addMaterial(Cesium.Material.RadarWaveType, {
  fabric: {
    type: Cesium.Material.RadarWaveType,
    uniforms: {
      color: new Cesium.Color(1.0, 0.0, 0.0, 0.7),
      speed: 3.0,
    },
    source: RadarWaveMaterial,
  },
  /**
   * Indicates whether Cesium should render the material with alpha blending.
   * @param material Material whose uniforms are being evaluated.
   * @returns Whether alpha blending is enabled.
   */
  translucent: function (material: C.Material) {
    return true
  },
})

/**
 * RadarOuter
 * @type {string}
 */
Cesium.Material.RadarOuterType = 'RadarOuter'
Cesium.Material._materialCache.addMaterial(Cesium.Material.RadarOuterType, {
  fabric: {
    type: Cesium.Material.RadarOuterType,
    uniforms: {
      color: new Cesium.Color(1.0, 0.0, 0.0, 0.7),
      speed: 3.0,
      repeat: 30.0,
      thickness: 0.3,
    },
    source: RadarOuterMaterial,
  },
  /**
   * Indicates whether Cesium should render the material with alpha blending.
   * @param material Material whose uniforms are being evaluated.
   * @returns Whether alpha blending is enabled.
   */
  translucent: function (material: C.Material) {
    return true
  },
})
