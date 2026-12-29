/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import { Cesium } from '../../../libs'
import WallDiffuseMaterial from '../shader/wall/WallDiffuseMaterial.glsl'
import WallImageTrailMaterial from '../shader/wall/WallImageTrailMaterial.glsl'
import WallLineTrailMaterial from '../shader/wall/WallLineTrailMaterial.glsl'
import WallTrailMaterial from '../shader/wall/WallTrailMaterial.glsl'

/**
 * WallDiffuse
 * @type {string}
 */
Cesium.Material.WallDiffuseType = 'WallDiffuse'
Cesium.Material._materialCache.addMaterial(Cesium.Material.WallDiffuseType, {
  fabric: {
    type: Cesium.Material.WallDiffuseType,
    uniforms: {
      color: new Cesium.Color(1.0, 0.0, 0.0, 0.7),
    },
    source: WallDiffuseMaterial,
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
 * WallImageTrail
 * @type {string}
 */
Cesium.Material.WallImageTrailType = 'WallImageTrail'
Cesium.Material._materialCache.addMaterial(Cesium.Material.WallImageTrailType, {
  fabric: {
    type: Cesium.Material.WallImageTrailType,
    uniforms: {
      image: Cesium.Material.DefaultImageId,
      color: new Cesium.Color(1.0, 0.0, 0.0, 0.7),
      speed: 3.0,
      repeat: new Cesium.Cartesian2(1, 1),
    },
    source: WallImageTrailMaterial,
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
 *  WallLineTrail
 * @type {string}
 */
Cesium.Material.WallLineTrailType = 'WallLineTrail'
Cesium.Material._materialCache.addMaterial(Cesium.Material.WallLineTrailType, {
  fabric: {
    type: Cesium.Material.WallLineTrailType,
    uniforms: {
      color: new Cesium.Color(1.0, 0.0, 0.0, 0.7),
      image: Cesium.Material.DefaultImageId,
      repeat: new Cesium.Cartesian2(1, 1),
      speed: 3.0,
    },
    source: WallLineTrailMaterial,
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
 * WallTrail
 * @type {string}
 */
Cesium.Material.WallTrailType = 'WallTrail'
Cesium.Material._materialCache.addMaterial(Cesium.Material.WallTrailType, {
  fabric: {
    type: Cesium.Material.WallTrailType,
    uniforms: {
      color: new Cesium.Color(1.0, 0.0, 0.0, 0.7),
      image: Cesium.Material.DefaultImageId,
      speed: 1,
    },
    source: WallTrailMaterial,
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
