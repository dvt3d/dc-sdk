/**
 * @Author : Caven Chen
 */

import type * as C from 'cesium'
import { Cesium } from '../../../libs'
import CylinderFadeMaterial from '../shader/cylinder/CylinderFadeMaterial.glsl'
import CylinderParticlesMaterial from '../shader/cylinder/CylinderParticlesMaterial.glsl'

/**
 * CylinderFade
 * @type {string}
 */
Cesium.Material.CylinderFadeType = 'CylinderFade'
Cesium.Material._materialCache.addMaterial(Cesium.Material.CylinderFadeType, {
  fabric: {
    type: Cesium.Material.CylinderFadeType,
    uniforms: {
      color: new Cesium.Color(1.0, 0.0, 0.0, 0.7),
    },
    source: CylinderFadeMaterial,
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
 * CylinderParticles
 * @type {string}
 */
Cesium.Material.CylinderParticlesType = 'CylinderParticles'
Cesium.Material._materialCache.addMaterial(
  Cesium.Material.CylinderParticlesType,
  {
    fabric: {
      type: Cesium.Material.CylinderParticlesType,
      uniforms: {
        color: new Cesium.Color(1.0, 0.0, 0.0, 0.7),
        image: Cesium.Material.DefaultImageId,
      },
      source: CylinderParticlesMaterial,
    },
    /**
     * Indicates whether Cesium should render the material with alpha blending.
     * @param material Material whose uniforms are being evaluated.
     * @returns Whether alpha blending is enabled.
     */
    translucent: function (material: C.Material) {
      return true
    },
  }
)
