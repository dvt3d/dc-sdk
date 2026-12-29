/**
 * @Author: Caven
 * @Date: 2021-05-01 17:38:47
 */

const __indexOf =
  Array.prototype.indexOf ||
  function (this: Record<string, any>, item: any) {
    for (let i = 0, l = this.length; i < l; i++) {
      if (i in this && this[i] === item) return i
    }
    return -1
  }

const vertexShaderBlit =
  'attribute vec4 position;\nvarying vec2 texcoord;\nvoid main(){\n    texcoord = position.xy*0.5+0.5;\n    gl_Position = position;\n}'

const fragmentShaderBlit =
  '#ifdef GL_FRAGMENT_PRECISION_HIGH\n    precision highp int;\n    precision highp float;\n#else\n    precision mediump int;\n    precision mediump float;\n#endif\nuniform sampler2D source;\nvarying vec2 texcoord;'

/**
 * Normalizes vendor-prefixed WebGL extension names.
 */
const nukeVendorPrefix = function () {
  let getExtension: WebGLRenderingContext['getExtension'],
    getSupportedExtensions: WebGLRenderingContext['getSupportedExtensions'],
    vendorRe: RegExp,
    vendors: string[]
  if (window.WebGLRenderingContext != null) {
    vendors = ['WEBKIT', 'MOZ', 'MS', 'O']
    vendorRe = /^WEBKIT_(.*)|MOZ_(.*)|MS_(.*)|O_(.*)/
    getExtension = WebGLRenderingContext.prototype.getExtension
    /**
     * Retrieves extension for webgl-heatmap.
     * @param name Lookup key.
     */
    WebGLRenderingContext.prototype.getExtension = function (name: string) {
      let extobj, match, vendor: string, _i, _len
      match = name.match(vendorRe)
      if (match !== null) {
        name = match[1]
      }
      extobj = getExtension.call(this, name)
      if (extobj === null) {
        for (_i = 0, _len = vendors.length; _i < _len; _i++) {
          vendor = vendors[_i]
          extobj = getExtension.call(this, vendor + '_' + name)
          if (extobj !== null) {
            return extobj
          }
        }
        return null
      } else {
        return extobj
      }
    }
    getSupportedExtensions =
      WebGLRenderingContext.prototype.getSupportedExtensions
    /** Lists extensions without duplicate vendor prefixes. */
    return (WebGLRenderingContext.prototype.getSupportedExtensions =
      function () {
        let extension, match, result, supported, _i, _len
        supported = getSupportedExtensions.call(this) || []
        result = []
        for (_i = 0, _len = supported.length; _i < _len; _i++) {
          extension = supported[_i]
          match = extension.match(vendorRe)
          if (match !== null) {
            extension = match[1]
          }
          if (__indexOf.call(result, extension) < 0) {
            result.push(extension)
          }
        }
        return result
      })
  }
}

/**
 * Tests floating-point texture support before exposing compatible WebGL extensions.
 */
const textureFloatShims = function () {
  let checkColorBuffer,
    checkFloatLinear,
    checkSupport,
    checkTexture,
    createSourceCanvas,
    getExtension: WebGLRenderingContext['getExtension'],
    getSupportedExtensions: WebGLRenderingContext['getSupportedExtensions'],
    name,
    shimExtensions: string[],
    shimLookup: Record<string, any>,
    unshimExtensions: string[],
    unshimLookup: Record<string, boolean>,
    _i,
    _len
  /**
   * Creates source canvas for webgl-heatmap.
   * @returns Canvas.
   */
  createSourceCanvas = function () {
    let canvas, ctx, imageData
    canvas = document.createElement('canvas')
    canvas.width = 2
    canvas.height = 2
    ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D context is unavailable')
    imageData = ctx.getImageData(0, 0, 2, 2)
    imageData.data.set(
      new Uint8ClampedArray([
        0, 0, 0, 0, 255, 255, 255, 255, 0, 0, 0, 0, 255, 255, 255, 255,
      ])
    )
    ctx.putImageData(imageData, 0, 0)
    return canvas
  }
  createSourceCanvas()
  /**
   * Checks float linear for webgl-heatmap.
   * @param gl WebGL context.
   * @param sourceType Source type.
   * @returns Whether the condition is satisfied.
   */
  checkFloatLinear = function (gl: WebGLRenderingContext, sourceType: number) {
    let buffer: WebGLBuffer | null,
      cleanup,
      fragmentShader,
      framebuffer: WebGLFramebuffer | null,
      positionLoc,
      program,
      readBuffer,
      result,
      source: WebGLTexture | null,
      sourceCanvas,
      sourceLoc,
      target: WebGLTexture | null,
      vertexShader,
      vertices
    program = gl.createProgram()
    vertexShader = gl.createShader(gl.VERTEX_SHADER)!
    gl.attachShader(program, vertexShader)
    gl.shaderSource(
      vertexShader,
      'attribute vec2 position;\nvoid main(){\n    gl_Position = vec4(position, 0.0, 1.0);\n}'
    )
    gl.compileShader(vertexShader)
    if (!gl.getShaderParameter(vertexShader, gl.COMPILE_STATUS)) {
      throw gl.getShaderInfoLog(vertexShader)
    }
    fragmentShader = gl.createShader(gl.FRAGMENT_SHADER)!
    gl.attachShader(program, fragmentShader)
    gl.shaderSource(
      fragmentShader,
      'uniform sampler2D source;\nvoid main(){\n    gl_FragColor = texture2D(source, vec2(1.0, 1.0));\n}'
    )
    gl.compileShader(fragmentShader)
    if (!gl.getShaderParameter(fragmentShader, gl.COMPILE_STATUS)) {
      throw gl.getShaderInfoLog(fragmentShader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw gl.getProgramInfoLog(program)
    }
    gl.useProgram(program)
    /**
     * Performs the cleanup operation on the heatmap WebGL resources.
     */
    cleanup = function () {
      gl.deleteShader(fragmentShader)
      gl.deleteShader(vertexShader)
      gl.deleteProgram(program)
      gl.deleteBuffer(buffer)
      gl.deleteTexture(source)
      gl.deleteTexture(target)
      gl.deleteFramebuffer(framebuffer)
      gl.bindBuffer(gl.ARRAY_BUFFER, null)
      gl.useProgram(null)
      gl.bindTexture(gl.TEXTURE_2D, null)
      return gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    }
    target = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, target)
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      2,
      2,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      null
    )
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    framebuffer = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      target,
      0
    )
    sourceCanvas = createSourceCanvas()
    source = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, source)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, sourceType, sourceCanvas)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    vertices = new Float32Array([1, 1, -1, 1, -1, -1, 1, 1, -1, -1, 1, -1])
    buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW)
    positionLoc = gl.getAttribLocation(program, 'position')
    sourceLoc = gl.getUniformLocation(program, 'source')
    gl.enableVertexAttribArray(positionLoc)
    gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0)
    gl.uniform1i(sourceLoc, 0)
    gl.drawArrays(gl.TRIANGLES, 0, 6)
    readBuffer = new Uint8Array(4 * 4)
    gl.readPixels(0, 0, 2, 2, gl.RGBA, gl.UNSIGNED_BYTE, readBuffer)
    result = Math.abs(readBuffer[0] - 127) < 10
    cleanup()
    return result
  }
  /**
   * Checks texture for webgl-heatmap.
   * @param gl WebGL context.
   * @param targetType Target type.
   * @returns Whether the condition is satisfied.
   */
  checkTexture = function (gl: WebGLRenderingContext, targetType: number) {
    let target
    target = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, target)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 2, 2, 0, gl.RGBA, targetType, null)
    if (gl.getError() === 0) {
      gl.deleteTexture(target)
      return true
    } else {
      gl.deleteTexture(target)
      return false
    }
  }
  /**
   * Checks color buffer for webgl-heatmap.
   * @param gl WebGL context.
   * @param targetType Target type.
   * @returns Whether the condition is satisfied.
   */
  checkColorBuffer = function (gl: WebGLRenderingContext, targetType: number) {
    let check, framebuffer, target
    target = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, target)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 2, 2, 0, gl.RGBA, targetType, null)
    framebuffer = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      target,
      0
    )
    check = gl.checkFramebufferStatus(gl.FRAMEBUFFER)
    gl.deleteTexture(target)
    gl.deleteFramebuffer(framebuffer)
    gl.bindTexture(gl.TEXTURE_2D, null)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    if (check === gl.FRAMEBUFFER_COMPLETE) {
      return true
    } else {
      return false
    }
  }
  shimExtensions = []
  shimLookup = {}
  unshimExtensions = []
  /**
   * Checks support for webgl-heatmap.
   * @returns Whether the condition is satisfied.
   */
  checkSupport = function () {
    let canvas,
      extobj,
      gl,
      halfFloatExt,
      halfFloatTexturing,
      singleFloatExt,
      singleFloatTexturing
    canvas = document.createElement('canvas')
    gl = null
    try {
      gl = canvas.getContext(
        'experimental-webgl'
      ) as WebGLRenderingContext | null
      if (gl === null) {
        gl = canvas.getContext('webgl')
      }
      // eslint-disable-next-line no-empty
    } catch (_error) {}
    if (gl != null) {
      singleFloatExt = gl.getExtension('OES_texture_float')
      if (singleFloatExt === null) {
        if (checkTexture(gl, gl.FLOAT)) {
          singleFloatTexturing = true
          shimExtensions.push('OES_texture_float')
          shimLookup.OES_texture_float = {
            shim: true,
          }
        } else {
          singleFloatTexturing = false
          unshimExtensions.push('OES_texture_float')
        }
      } else {
        if (checkTexture(gl, gl.FLOAT)) {
          singleFloatTexturing = true
          shimExtensions.push('OES_texture_float')
        } else {
          singleFloatTexturing = false
          unshimExtensions.push('OES_texture_float')
        }
      }
      if (singleFloatTexturing) {
        extobj = gl.getExtension('WEBGL_color_buffer_float')
        if (extobj === null) {
          if (checkColorBuffer(gl, gl.FLOAT)) {
            shimExtensions.push('WEBGL_color_buffer_float')
            shimLookup.WEBGL_color_buffer_float = {
              shim: true,
              RGBA32F_EXT: 0x8814,
              RGB32F_EXT: 0x8815,
              FRAMEBUFFER_ATTACHMENT_COMPONENT_TYPE_EXT: 0x8211,
              UNSIGNED_NORMALIZED_EXT: 0x8c17,
            }
          } else {
            unshimExtensions.push('WEBGL_color_buffer_float')
          }
        } else {
          if (checkColorBuffer(gl, gl.FLOAT)) {
            shimExtensions.push('WEBGL_color_buffer_float')
          } else {
            unshimExtensions.push('WEBGL_color_buffer_float')
          }
        }
        extobj = gl.getExtension('OES_texture_float_linear')
        if (extobj === null) {
          if (checkFloatLinear(gl, gl.FLOAT)) {
            shimExtensions.push('OES_texture_float_linear')
            shimLookup.OES_texture_float_linear = {
              shim: true,
            }
          } else {
            unshimExtensions.push('OES_texture_float_linear')
          }
        } else {
          if (checkFloatLinear(gl, gl.FLOAT)) {
            shimExtensions.push('OES_texture_float_linear')
          } else {
            unshimExtensions.push('OES_texture_float_linear')
          }
        }
      }
      halfFloatExt = gl.getExtension('OES_texture_half_float')
      if (halfFloatExt === null) {
        if (checkTexture(gl, 0x8d61)) {
          halfFloatTexturing = true
          shimExtensions.push('OES_texture_half_float')
          halfFloatExt = shimLookup.OES_texture_half_float = {
            HALF_FLOAT_OES: 0x8d61,
            shim: true,
          }
        } else {
          halfFloatTexturing = false
          unshimExtensions.push('OES_texture_half_float')
        }
      } else {
        if (checkTexture(gl, halfFloatExt!.HALF_FLOAT_OES)) {
          halfFloatTexturing = true
          shimExtensions.push('OES_texture_half_float')
        } else {
          halfFloatTexturing = false
          unshimExtensions.push('OES_texture_half_float')
        }
      }
      if (halfFloatTexturing) {
        extobj = gl.getExtension('EXT_color_buffer_half_float')
        if (extobj === null) {
          if (checkColorBuffer(gl, halfFloatExt!.HALF_FLOAT_OES)) {
            shimExtensions.push('EXT_color_buffer_half_float')
            shimLookup.EXT_color_buffer_half_float = {
              shim: true,
              RGBA16F_EXT: 0x881a,
              RGB16F_EXT: 0x881b,
              FRAMEBUFFER_ATTACHMENT_COMPONENT_TYPE_EXT: 0x8211,
              UNSIGNED_NORMALIZED_EXT: 0x8c17,
            }
          } else {
            unshimExtensions.push('EXT_color_buffer_half_float')
          }
        } else {
          if (checkColorBuffer(gl, halfFloatExt!.HALF_FLOAT_OES)) {
            shimExtensions.push('EXT_color_buffer_half_float')
          } else {
            unshimExtensions.push('EXT_color_buffer_half_float')
          }
        }
        extobj = gl.getExtension('OES_texture_half_float_linear')
        if (extobj === null) {
          if (checkFloatLinear(gl, halfFloatExt!.HALF_FLOAT_OES)) {
            shimExtensions.push('OES_texture_half_float_linear')
            return (shimLookup.OES_texture_half_float_linear = {
              shim: true,
            })
          } else {
            return unshimExtensions.push('OES_texture_half_float_linear')
          }
        } else {
          if (checkFloatLinear(gl, halfFloatExt!.HALF_FLOAT_OES)) {
            return shimExtensions.push('OES_texture_half_float_linear')
          } else {
            return unshimExtensions.push('OES_texture_half_float_linear')
          }
        }
      }
    }
  }
  if (window.WebGLRenderingContext != null) {
    checkSupport()
    unshimLookup = {}
    for (_i = 0, _len = unshimExtensions.length; _i < _len; _i++) {
      name = unshimExtensions[_i]
      unshimLookup[name] = true
    }
    getExtension = WebGLRenderingContext.prototype.getExtension
    /**
     * Retrieves extension for webgl-heatmap.
     * @param name Lookup key.
     */
    WebGLRenderingContext.prototype.getExtension = function (name: string) {
      let extobj
      extobj = shimLookup[name]
      if (extobj === void 0) {
        if (unshimLookup[name]) {
          return null
        } else {
          return getExtension.call(this, name)
        }
      } else {
        return extobj
      }
    }
    getSupportedExtensions =
      WebGLRenderingContext.prototype.getSupportedExtensions
    /**
     * Retrieves supported extensions for webgl-heatmap.
     * @returns Names of extensions available on this WebGL context.
     */
    WebGLRenderingContext.prototype.getSupportedExtensions = function () {
      let extension, result, supported, _j, _k, _len1, _len2
      supported = getSupportedExtensions.call(this) || []
      result = []
      for (_j = 0, _len1 = supported.length; _j < _len1; _j++) {
        extension = supported[_j]
        if (unshimLookup[extension] === void 0) {
          result.push(extension)
        }
      }
      for (_k = 0, _len2 = shimExtensions.length; _k < _len2; _k++) {
        extension = shimExtensions[_k]
        if (__indexOf.call(result, extension) < 0) {
          result.push(extension)
        }
      }
      return result
    }
    /** Selects a floating-point texture format for the requested capabilities.
     * @param spec Required and preferred texture capabilities.
     * @returns The best matching format supported by this context.
     */
    return (WebGLRenderingContext.prototype.getFloatExtension = function (
      this: Record<string, any>,
      spec: any
    ) {
      let candidate,
        candidates,
        half,
        halfFramebuffer,
        halfLinear,
        halfTexture,
        i,
        importance,
        preference,
        result,
        single,
        singleFramebuffer,
        singleLinear,
        singleTexture,
        use,
        _j,
        _k,
        _l,
        _len1,
        _len2,
        _len3,
        _len4,
        _m,
        _ref,
        _ref1,
        _ref2
      if (spec.prefer == null) {
        spec.prefer = ['half']
      }
      if (spec.require == null) {
        spec.require = []
      }
      if (spec.throws == null) {
        spec.throws = true
      }
      singleTexture = this.getExtension('OES_texture_float')
      halfTexture = this.getExtension('OES_texture_half_float')
      singleFramebuffer = this.getExtension('WEBGL_color_buffer_float')
      halfFramebuffer = this.getExtension('EXT_color_buffer_half_float')
      singleLinear = this.getExtension('OES_texture_float_linear')
      halfLinear = this.getExtension('OES_texture_half_float_linear')
      single = {
        texture: singleTexture !== null,
        filterable: singleLinear !== null,
        renderable: singleFramebuffer !== null,
        score: 0,
        precision: 'single',
        half: false,
        single: true,
        type: this.FLOAT,
      }
      half = {
        texture: halfTexture !== null,
        filterable: halfLinear !== null,
        renderable: halfFramebuffer !== null,
        score: 0,
        precision: 'half',
        half: true,
        single: false,
        type:
          (_ref = halfTexture != null ? halfTexture.HALF_FLOAT_OES : void 0) !=
          null
            ? _ref
            : null,
      }
      candidates = []
      if (single.texture) {
        candidates.push(single)
      }
      if (half.texture) {
        candidates.push(half)
      }
      result = []
      for (_j = 0, _len1 = candidates.length; _j < _len1; _j++) {
        candidate = candidates[_j]
        use = true
        _ref1 = spec.require
        for (_k = 0, _len2 = _ref1.length; _k < _len2; _k++) {
          name = _ref1[_k]
          if (candidate[name as keyof typeof candidate] === false) {
            use = false
          }
        }
        if (use) {
          result.push(candidate)
        }
      }
      for (_l = 0, _len3 = result.length; _l < _len3; _l++) {
        candidate = result[_l]
        _ref2 = spec.prefer
        for (i = _m = 0, _len4 = _ref2.length; _m < _len4; i = ++_m) {
          preference = _ref2[i]
          importance = Math.pow(2, spec.prefer.length - i - 1)
          if (candidate[preference as keyof typeof candidate]) {
            candidate.score += importance
          }
        }
      }
      result.sort((a, b) => b.score - a.score)
      if (result.length === 0) {
        if (spec.throws) {
          throw (
            'No floating point texture support that is ' +
            spec.require.join(', ')
          )
        } else {
          return null
        }
      } else {
        result = result[0]
        return {
          filterable: result.filterable,
          renderable: result.renderable,
          type: result.type,
          precision: result.precision,
        }
      }
    })
  }
}

let extensionsInitialized = false

const Shader = (function () {
  /**
   * Performs the shader operation on the heatmap WebGL resources.
   * @param gl WebGL context.
   * @param _arg Arg.
   */
  function Shader(
    this: Record<string, any>,
    gl: WebGLRenderingContext,
    _arg: any
  ) {
    let fragment, vertex
    this.gl = gl
    vertex = _arg.vertex
    fragment = _arg.fragment
    this.program = this.gl.createProgram()
    this.vs = this.gl.createShader(this.gl.VERTEX_SHADER)
    this.fs = this.gl.createShader(this.gl.FRAGMENT_SHADER)
    this.gl.attachShader(this.program, this.vs)
    this.gl.attachShader(this.program, this.fs)
    this.compileShader(this.vs, vertex)
    this.compileShader(this.fs, fragment)
    this.link()
    this.value_cache = {}
    this.uniform_cache = {}
    this.attribCache = {}
  }

  /**
   * Performs the attrib location operation on the heatmap WebGL resources.
   * @param name Lookup key.
   * @returns Location.
   */
  Shader.prototype.attribLocation = function (
    this: Record<string, any>,
    name: string
  ) {
    let location = this.attribCache[name]
    if (location === void 0) {
      location = this.attribCache[name] = this.gl.getAttribLocation(
        this.program,
        name
      )
    }
    return location
  }

  /**
   * Performs the compile shader operation on the heatmap WebGL resources.
   * @param shader Shader.
   * @param source Source.
   */
  Shader.prototype.compileShader = function (
    this: Record<string, any>,
    shader: any,
    source: any
  ) {
    this.gl.shaderSource(shader, source)
    this.gl.compileShader(shader)
    if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
      throw 'Shader Compile Error: ' + this.gl.getShaderInfoLog(shader)
    }
  }

  /**
   * Performs the link operation on the heatmap WebGL resources.
   */
  Shader.prototype.link = function (this: Record<string, any>) {
    this.gl.linkProgram(this.program)
    if (!this.gl.getProgramParameter(this.program, this.gl.LINK_STATUS)) {
      throw 'Shader Link Error: ' + this.gl.getProgramInfoLog(this.program)
    }
  }

  /**
   * Performs the use operation on the heatmap WebGL resources.
   * @returns This instance for chaining.
   */
  Shader.prototype.use = function (this: Record<string, any>) {
    this.gl.useProgram(this.program)
    return this
  }

  /**
   * Performs the uniform loc operation on the heatmap WebGL resources.
   * @param name Lookup key.
   * @returns Location.
   */
  Shader.prototype.uniformLoc = function (
    this: Record<string, any>,
    name: string
  ) {
    let location = this.uniform_cache[name]
    if (location === void 0) {
      location = this.uniform_cache[name] = this.gl.getUniformLocation(
        this.program,
        name
      )
    }
    return location
  }

  /**
   * Performs the int operation on the heatmap WebGL resources.
   * @param name Lookup key.
   * @param value Value to apply.
   * @returns This instance for chaining.
   */
  Shader.prototype.int = function (
    this: Record<string, any>,
    name: string,
    value: any
  ) {
    let cached, loc
    cached = this.value_cache[name]
    if (cached !== value) {
      this.value_cache[name] = value
      loc = this.uniformLoc(name)
      if (loc) {
        this.gl.uniform1i(loc, value)
      }
    }
    return this
  }

  /**
   * Performs the vec2 operation on the heatmap WebGL resources.
   * @param name Lookup key.
   * @param a A.
   * @param b B.
   * @returns This instance for chaining.
   */
  Shader.prototype.vec2 = function (
    this: Record<string, any>,
    name: string,
    a: any,
    b: any
  ) {
    let loc
    loc = this.uniformLoc(name)
    if (loc) {
      this.gl.uniform2f(loc, a, b)
    }
    return this
  }

  /**
   * Performs the float operation on the heatmap WebGL resources.
   * @param name Lookup key.
   * @param value Value to apply.
   * @returns This instance for chaining.
   */
  Shader.prototype.float = function (
    this: Record<string, any>,
    name: string,
    value: any
  ) {
    let cached, loc
    cached = this.value_cache[name]
    if (cached !== value) {
      this.value_cache[name] = value
      loc = this.uniformLoc(name)
      if (loc) {
        this.gl.uniform1f(loc, value)
      }
    }
    return this
  }

  return Shader as unknown as new (
    ...args: Parameters<typeof Shader>
  ) => Record<string, any>
})()

const Framebuffer = (function () {
  /**
   * Performs the framebuffer operation on the heatmap WebGL resources.
   * @param gl WebGL context.
   */
  function Framebuffer(this: Record<string, any>, gl: WebGLRenderingContext) {
    this.gl = gl
    this.buffer = this.gl.createFramebuffer()
  }

  /**
   * Releases resources owned by this instance.
   */
  Framebuffer.prototype.destroy = function (this: Record<string, any>) {
    return this.gl.deleteFRamebuffer(this.buffer)
  }

  /**
   * Performs the bind operation on the heatmap WebGL resources.
   * @returns This instance for chaining.
   */
  Framebuffer.prototype.bind = function (this: Record<string, any>) {
    this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, this.buffer)
    return this
  }

  /**
   * Performs the unbind operation on the heatmap WebGL resources.
   * @returns This instance for chaining.
   */
  Framebuffer.prototype.unbind = function (this: Record<string, any>) {
    this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, null)
    return this
  }

  /**
   * Performs the check operation on the heatmap WebGL resources.
   * @returns This instance for chaining.
   */
  Framebuffer.prototype.check = function (this: Record<string, any>) {
    let result
    result = this.gl.checkFramebufferStatus(this.gl.FRAMEBUFFER)
    switch (result) {
      case this.gl.FRAMEBUFFER_UNSUPPORTED:
        throw 'Framebuffer is unsupported'
        // eslint-disable-next-line no-unreachable
        break
      case this.gl.FRAMEBUFFER_INCOMPLETE_ATTACHMENT:
        throw 'Framebuffer incomplete attachment'
        // eslint-disable-next-line no-unreachable
        break
      case this.gl.FRAMEBUFFER_INCOMPLETE_DIMENSIONS:
        throw 'Framebuffer incomplete dimensions'
        // eslint-disable-next-line no-unreachable
        break
      case this.gl.FRAMEBUFFER_INCOMPLETE_MISSING_ATTACHMENT:
        throw 'Framebuffer incomplete missing attachment'
    }
    return this
  }

  /**
   * Performs the color operation on the heatmap WebGL resources.
   * @param texture Texture.
   * @returns This instance for chaining.
   */
  Framebuffer.prototype.color = function (
    this: Record<string, any>,
    texture: any
  ) {
    this.gl.framebufferTexture2D(
      this.gl.FRAMEBUFFER,
      this.gl.COLOR_ATTACHMENT0,
      texture.target,
      texture.handle,
      0
    )
    this.check()
    return this
  }

  /**
   * Performs the depth operation on the heatmap WebGL resources.
   * @param buffer Buffer.
   * @returns This instance for chaining.
   */
  Framebuffer.prototype.depth = function (
    this: Record<string, any>,
    buffer: any
  ) {
    this.gl.framebufferRenderbuffer(
      this.gl.FRAMEBUFFER,
      this.gl.DEPTH_ATTACHMENT,
      this.gl.RENDERBUFFER,
      buffer.id
    )
    this.check()
    return this
  }

  /**
   * Releases resources owned by this instance.
   */
  Framebuffer.prototype.destroy = function (this: Record<string, any>) {
    return this.gl.deleteFramebuffer(this.buffer)
  }

  return Framebuffer as unknown as new (
    ...args: Parameters<typeof Framebuffer>
  ) => Record<string, any>
})()

const Texture = (function () {
  /**
   * Performs the texture operation on the heatmap WebGL resources.
   * @param gl WebGL context.
   * @param params Event payload.
   */
  function Texture(
    this: Record<string, any>,
    gl: WebGLRenderingContext,
    params: Record<string, any>
  ) {
    let _ref, _ref1
    this.gl = gl
    if (params == null) {
      params = {}
    }
    this.channels =
      this.gl[((_ref = params.channels) != null ? _ref : 'rgba').toUpperCase()]
    if (typeof params.type === 'number') {
      this.type = params.type
    } else {
      this.type =
        this.gl[
          ((_ref1 = params.type) != null
            ? _ref1
            : 'unsigned_byte'
          ).toUpperCase()
        ]
    }
    switch (this.channels) {
      case this.gl.RGBA:
        this.chancount = 4
        break
      case this.gl.RGB:
        this.chancount = 3
        break
      case this.gl.LUMINANCE_ALPHA:
        this.chancount = 2
        break
      default:
        this.chancount = 1
    }
    this.target = this.gl.TEXTURE_2D
    this.handle = this.gl.createTexture()
  }

  /**
   * Releases resources owned by this instance.
   */
  Texture.prototype.destroy = function (this: Record<string, any>) {
    return this.gl.deleteTexture(this.handle)
  }

  /**
   * Performs the bind operation on the heatmap WebGL resources.
   * @param unit Unit.
   * @returns This instance for chaining.
   */
  Texture.prototype.bind = function (this: Record<string, any>, unit: any) {
    if (unit == null) {
      unit = 0
    }
    if (unit > 15) {
      throw 'Texture unit too large: ' + unit
    }
    this.gl.activeTexture(this.gl.TEXTURE0 + unit)
    this.gl.bindTexture(this.target, this.handle)
    return this
  }

  /**
   * Configures size for webgl-heatmap.
   * @param width Width.
   * @param height Height.
   * @returns This instance for chaining.
   */
  Texture.prototype.setSize = function (
    this: Record<string, any>,
    width: number,
    height: number
  ) {
    this.width = width
    this.height = height
    this.gl.texImage2D(
      this.target,
      0,
      this.channels,
      this.width,
      this.height,
      0,
      this.channels,
      this.type,
      null
    )
    return this
  }

  /**
   * Performs the upload operation on the heatmap WebGL resources.
   * @param data Input data.
   * @returns This instance for chaining.
   */
  Texture.prototype.upload = function (this: Record<string, any>, data: any) {
    this.width = data.width
    this.height = data.height
    this.gl.texImage2D(
      this.target,
      0,
      this.channels,
      this.channels,
      this.type,
      data
    )
    return this
  }

  /**
   * Performs the linear operation on the heatmap WebGL resources.
   * @returns This instance for chaining.
   */
  Texture.prototype.linear = function (this: Record<string, any>) {
    this.gl.texParameteri(
      this.target,
      this.gl.TEXTURE_MAG_FILTER,
      this.gl.LINEAR
    )
    this.gl.texParameteri(
      this.target,
      this.gl.TEXTURE_MIN_FILTER,
      this.gl.LINEAR
    )
    return this
  }

  /**
   * Performs the nearest operation on the heatmap WebGL resources.
   * @returns This instance for chaining.
   */
  Texture.prototype.nearest = function (this: Record<string, any>) {
    this.gl.texParameteri(
      this.target,
      this.gl.TEXTURE_MAG_FILTER,
      this.gl.NEAREST
    )
    this.gl.texParameteri(
      this.target,
      this.gl.TEXTURE_MIN_FILTER,
      this.gl.NEAREST
    )
    return this
  }

  /**
   * Performs the clamp to edge operation on the heatmap WebGL resources.
   * @returns This instance for chaining.
   */
  Texture.prototype.clampToEdge = function (this: Record<string, any>) {
    this.gl.texParameteri(
      this.target,
      this.gl.TEXTURE_WRAP_S,
      this.gl.CLAMP_TO_EDGE
    )
    this.gl.texParameteri(
      this.target,
      this.gl.TEXTURE_WRAP_T,
      this.gl.CLAMP_TO_EDGE
    )
    return this
  }

  /**
   * Performs the repeat operation on the heatmap WebGL resources.
   * @returns This instance for chaining.
   */
  Texture.prototype.repeat = function (this: Record<string, any>) {
    this.gl.texParameteri(this.target, this.gl.TEXTURE_WRAP_S, this.gl.REPEAT)
    this.gl.texParameteri(this.target, this.gl.TEXTURE_WRAP_T, this.gl.REPEAT)
    return this
  }

  return Texture as unknown as new (
    ...args: Parameters<typeof Texture>
  ) => Record<string, any>
})()

const Node = (function () {
  /**
   * Performs the node operation on the heatmap WebGL resources.
   * @param gl WebGL context.
   * @param width Width.
   * @param height Height.
   */
  function Node(
    this: Record<string, any>,
    gl: WebGLRenderingContext,
    width: number,
    height: number
  ) {
    let floatExt
    this.gl = gl
    this.width = width
    this.height = height
    floatExt = this.gl.getFloatExtension({
      require: ['renderable'],
    })
    this.texture = new Texture(this.gl, {
      type: floatExt.type,
    })
      .bind(0)
      .setSize(this.width, this.height)
      .nearest()
      .clampToEdge()
    this.fbo = new Framebuffer(this.gl).bind().color(this.texture).unbind()
  }

  /**
   * Performs the use operation on the heatmap WebGL resources.
   */
  Node.prototype.use = function (this: Record<string, any>) {
    return this.fbo.bind()
  }

  /**
   * Performs the bind operation on the heatmap WebGL resources.
   * @param unit Unit.
   */
  Node.prototype.bind = function (this: Record<string, any>, unit: any) {
    return this.texture.bind(unit)
  }

  /**
   * Performs the end operation on the heatmap WebGL resources.
   */
  Node.prototype.end = function (this: Record<string, any>) {
    return this.fbo.unbind()
  }

  /**
   * Resizes the webgl-heatmap.
   * @param width Width.
   * @param height Height.
   */
  Node.prototype.resize = function (
    this: Record<string, any>,
    width: number,
    height: number
  ) {
    this.width = width
    this.height = height
    return this.texture.bind(0).setSize(this.width, this.height)
  }

  return Node as unknown as new (
    ...args: Parameters<typeof Node>
  ) => Record<string, any>
})()

const Heights = (function () {
  /**
   * Performs the heights operation on the heatmap WebGL resources.
   * @param heatmap Heatmap.
   * @param gl WebGL context.
   * @param width Width.
   * @param height Height.
   */
  function Heights(
    this: Record<string, any>,
    heatmap: any,
    gl: WebGLRenderingContext,
    width: number,
    height: number
  ) {
    let i, _i, _ref
    this.heatmap = heatmap
    this.gl = gl
    this.width = width
    this.height = height
    this.shader = new Shader(this.gl, {
      vertex:
        'attribute vec4 position, intensity;\nvarying vec2 off, dim;\nvarying float vIntensity;\nuniform vec2 viewport;\n\nvoid main(){\n    dim = abs(position.zw);\n    off = position.zw;\n    vec2 pos = position.xy + position.zw;\n    vIntensity = intensity.x;\n    gl_Position = vec4((pos/viewport)*2.0-1.0, 0.0, 1.0);\n}',
      fragment:
        '#ifdef GL_FRAGMENT_PRECISION_HIGH\n    precision highp int;\n    precision highp float;\n#else\n    precision mediump int;\n    precision mediump float;\n#endif\nvarying vec2 off, dim;\nvarying float vIntensity;\nvoid main(){\n    float falloff = (1.0 - smoothstep(0.0, 1.0, length(off/dim)));\n    float intensity = falloff*vIntensity;\n    gl_FragColor = vec4(intensity);\n}',
    })
    this.clampShader = new Shader(this.gl, {
      vertex: vertexShaderBlit,
      fragment:
        fragmentShaderBlit +
        'uniform float low, high;\nvoid main(){\n    gl_FragColor = vec4(clamp(texture2D(source, texcoord).rgb, low, high), 1.0);\n}',
    })
    this.multiplyShader = new Shader(this.gl, {
      vertex: vertexShaderBlit,
      fragment:
        fragmentShaderBlit +
        'uniform float value;\nvoid main(){\n    gl_FragColor = vec4(texture2D(source, texcoord).rgb*value, 1.0);\n}',
    })
    this.blurShader = new Shader(this.gl, {
      vertex: vertexShaderBlit,
      fragment:
        fragmentShaderBlit +
        'uniform vec2 viewport;\nvoid main(){\n    vec4 result = vec4(0.0);\n    for(int x=-1; x<=1; x++){\n        for(int y=-1; y<=1; y++){\n            vec2 off = vec2(x,y)/viewport;\n            //float factor = 1.0 - smoothstep(0.0, 1.5, length(off));\n            float factor = 1.0;\n            result += vec4(texture2D(source, texcoord+off).rgb*factor, factor);\n        }\n    }\n    gl_FragColor = vec4(result.rgb/result.w, 1.0);\n}',
    })
    this.nodeBack = new Node(this.gl, this.width, this.height)
    this.nodeFront = new Node(this.gl, this.width, this.height)
    this.vertexBuffer = this.gl.createBuffer()
    this.vertexSize = 8
    this.maxPointCount = 1024 * 10
    this.vertexBufferData = new Float32Array(
      this.maxPointCount * this.vertexSize * 6
    )
    this.vertexBufferViews = []
    for (
      i = _i = 0, _ref = this.maxPointCount;
      0 <= _ref ? _i < _ref : _i > _ref;
      i = 0 <= _ref ? ++_i : --_i
    ) {
      this.vertexBufferViews.push(
        new Float32Array(
          this.vertexBufferData.buffer,
          0,
          i * this.vertexSize * 6
        )
      )
    }
    this.bufferIndex = 0
    this.pointCount = 0
  }

  /**
   * Resizes the webgl-heatmap.
   * @param width Width.
   * @param height Height.
   */
  Heights.prototype.resize = function (
    this: Record<string, any>,
    width: number,
    height: number
  ) {
    this.width = width
    this.height = height
    this.nodeBack.resize(this.width, this.height)
    return this.nodeFront.resize(this.width, this.height)
  }

  /**
   * Updates the webgl-heatmap.
   */
  Heights.prototype.update = function (this: Record<string, any>) {
    var intensityLoc, positionLoc
    if (this.pointCount > 0) {
      this.gl.enable(this.gl.BLEND)
      this.nodeFront.use()
      this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.vertexBuffer)
      this.gl.bufferData(
        this.gl.ARRAY_BUFFER,
        this.vertexBufferViews[this.pointCount],
        this.gl.STREAM_DRAW
      )
      positionLoc = this.shader.attribLocation('position')
      intensityLoc = this.shader.attribLocation('intensity')
      this.gl.enableVertexAttribArray(1)
      this.gl.vertexAttribPointer(
        positionLoc,
        4,
        this.gl.FLOAT,
        false,
        8 * 4,
        0
      )
      this.gl.vertexAttribPointer(
        intensityLoc,
        4,
        this.gl.FLOAT,
        false,
        8 * 4,
        4 * 4
      )
      this.shader.use().vec2('viewport', this.width, this.height)
      this.gl.drawArrays(this.gl.TRIANGLES, 0, this.pointCount * 6)
      this.gl.disableVertexAttribArray(1)
      this.pointCount = 0
      this.bufferIndex = 0
      this.nodeFront.end()
      return this.gl.disable(this.gl.BLEND)
    }
  }

  /**
   * Clears the webgl-heatmap.
   */
  Heights.prototype.clear = function (this: Record<string, any>) {
    this.nodeFront.use()
    this.gl.clearColor(0, 0, 0, 1)
    this.gl.clear(this.gl.COLOR_BUFFER_BIT)
    return this.nodeFront.end()
  }

  /**
   * Performs the clamp operation on the heatmap WebGL resources.
   * @param min Lower bound.
   * @param max Upper bound.
   */
  Heights.prototype.clamp = function (
    this: Record<string, any>,
    min: number,
    max: number
  ) {
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.heatmap.quad)
    this.gl.vertexAttribPointer(0, 4, this.gl.FLOAT, false, 0, 0)
    this.nodeFront.bind(0)
    this.nodeBack.use()
    this.clampShader.use().int('source', 0).float('low', min).float('high', max)
    this.gl.drawArrays(this.gl.TRIANGLES, 0, 6)
    this.nodeBack.end()
    return this.swap()
  }

  /**
   * Performs the multiply operation on the heatmap WebGL resources.
   * @param value Value to apply.
   */
  Heights.prototype.multiply = function (
    this: Record<string, any>,
    value: any
  ) {
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.heatmap.quad)
    this.gl.vertexAttribPointer(0, 4, this.gl.FLOAT, false, 0, 0)
    this.nodeFront.bind(0)
    this.nodeBack.use()
    this.multiplyShader.use().int('source', 0).float('value', value)
    this.gl.drawArrays(this.gl.TRIANGLES, 0, 6)
    this.nodeBack.end()
    return this.swap()
  }

  /**
   * Performs the blur operation on the heatmap WebGL resources.
   */
  Heights.prototype.blur = function (this: Record<string, any>) {
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.heatmap.quad)
    this.gl.vertexAttribPointer(0, 4, this.gl.FLOAT, false, 0, 0)
    this.nodeFront.bind(0)
    this.nodeBack.use()
    this.blurShader
      .use()
      .int('source', 0)
      .vec2('viewport', this.width, this.height)
    this.gl.drawArrays(this.gl.TRIANGLES, 0, 6)
    this.nodeBack.end()
    return this.swap()
  }

  /**
   * Performs the swap operation on the heatmap WebGL resources.
   */
  Heights.prototype.swap = function (this: Record<string, any>) {
    let tmp = this.nodeFront
    this.nodeFront = this.nodeBack
    return (this.nodeBack = tmp)
  }

  /**
   * Adds vertex for webgl-heatmap.
   * @param x Horizontal coordinate.
   * @param y Vertical coordinate.
   * @param xs Xs.
   * @param ys Ys.
   * @param intensity Intensity.
   */
  Heights.prototype.addVertex = function (
    this: Record<string, any>,
    x: number,
    y: number,
    xs: number,
    ys: number,
    intensity: number
  ) {
    this.vertexBufferData[this.bufferIndex++] = x
    this.vertexBufferData[this.bufferIndex++] = y
    this.vertexBufferData[this.bufferIndex++] = xs
    this.vertexBufferData[this.bufferIndex++] = ys
    this.vertexBufferData[this.bufferIndex++] = intensity
    this.vertexBufferData[this.bufferIndex++] = intensity
    this.vertexBufferData[this.bufferIndex++] = intensity
    return (this.vertexBufferData[this.bufferIndex++] = intensity)
  }

  /**
   * Adds point for webgl-heatmap.
   * @param x Horizontal coordinate.
   * @param y Vertical coordinate.
   * @param size Display dimensions.
   * @param intensity Intensity.
   */
  Heights.prototype.addPoint = function (
    this: Record<string, any>,
    x: number,
    y: number,
    size: number,
    intensity: number
  ) {
    let s
    if (size == null) {
      size = 50
    }
    if (intensity == null) {
      intensity = 0.2
    }
    if (this.pointCount >= this.maxPointCount - 1) {
      this.update()
    }
    y = this.height - y
    s = size / 2
    this.addVertex(x, y, -s, -s, intensity)
    this.addVertex(x, y, +s, -s, intensity)
    this.addVertex(x, y, -s, +s, intensity)
    this.addVertex(x, y, -s, +s, intensity)
    this.addVertex(x, y, +s, -s, intensity)
    this.addVertex(x, y, +s, +s, intensity)
    return (this.pointCount += 1)
  }

  return Heights as unknown as new (
    ...args: Parameters<typeof Heights>
  ) => Record<string, any>
})()

const WebGLHeatmap = (function () {
  /**
   * Performs the web glheatmap operation on the heatmap WebGL resources.
   * @param _arg Arg.
   */
  function WebGLHeatmap(this: Record<string, any>, _arg: any) {
    let alphaEnd,
      alphaRange,
      alphaStart,
      getColorFun,
      gradientTexture,
      image: HTMLImageElement,
      intensityToAlpha,
      output,
      quad,
      textureGradient: any,
      _ref,
      _ref1
    ;((_ref = _arg != null ? _arg : {}),
      (this.canvas = _ref.canvas),
      (this.width = _ref.width),
      (this.height = _ref.height),
      (intensityToAlpha = _ref.intensityToAlpha),
      (gradientTexture = _ref.gradientTexture),
      (alphaRange = _ref.alphaRange))
    if (!this.canvas) {
      this.canvas = document.createElement('canvas')
    }
    try {
      this.gl = this.canvas.getContext('experimental-webgl', {
        depth: false,
        antialias: false,
      })
      if (this.gl === null) {
        this.gl = this.canvas.getContext('webgl', {
          depth: false,
          antialias: false,
        })
        if (this.gl === null) {
          throw 'WebGL not supported'
        }
      }
    } catch (_error) {
      throw 'WebGL not supported'
    }
    if (window.WebGLDebugUtils != null) {
      // eslint-disable-next-line no-undef
      this.gl = window.WebGLDebugUtils.makeDebugContext(
        this.gl,
        function (err: any, funcName: string, args: any) {
          // eslint-disable-next-line no-undef
          throw (
            window.WebGLDebugUtils!.glEnumToString(err) +
            ' was caused by call to: ' +
            funcName
          )
        }
      )
    }
    this.gl.enableVertexAttribArray(0)
    this.gl.blendFunc(this.gl.ONE, this.gl.ONE)
    if (gradientTexture) {
      textureGradient = this.gradientTexture = new Texture(this.gl, {
        channels: 'rgba',
      })
        .bind(0)
        .setSize(2, 2)
        .nearest()
        .clampToEdge()
      if (typeof gradientTexture === 'string') {
        image = new Image()
        /**
         * Performs the onload operation on the heatmap WebGL resources.
         */
        image.onload = function () {
          return textureGradient.bind().upload(image)
        }
        image.src = gradientTexture
      } else {
        if (gradientTexture.width > 0 && gradientTexture.height > 0) {
          textureGradient.upload(gradientTexture)
        } else {
          /**
           * Performs the onload operation on the heatmap WebGL resources.
           */
          gradientTexture.onload = function () {
            return textureGradient.upload(gradientTexture)
          }
        }
      }
      getColorFun =
        'uniform sampler2D gradientTexture;\nvec3 getColor(float intensity){\n    return texture2D(gradientTexture, vec2(intensity, 0.0)).rgb;\n}'
    } else {
      textureGradient = null
      getColorFun =
        'vec3 getColor(float intensity){\n    vec3 blue = vec3(0.0, 0.0, 1.0);\n    vec3 cyan = vec3(0.0, 1.0, 1.0);\n    vec3 green = vec3(0.0, 1.0, 0.0);\n    vec3 yellow = vec3(1.0, 1.0, 0.0);\n    vec3 red = vec3(1.0, 0.0, 0.0);\n\n    vec3 color = (\n        fade(-0.25, 0.25, intensity)*blue +\n        fade(0.0, 0.5, intensity)*cyan +\n        fade(0.25, 0.75, intensity)*green +\n        fade(0.5, 1.0, intensity)*yellow +\n        smoothstep(0.75, 1.0, intensity)*red\n    );\n    return color;\n}'
    }
    if (intensityToAlpha == null) {
      intensityToAlpha = true
    }
    if (intensityToAlpha) {
      ;((_ref1 = alphaRange != null ? alphaRange : [0, 1]),
        (alphaStart = _ref1[0]),
        (alphaEnd = _ref1[1]))
      output =
        'vec4 alphaFun(vec3 color, float intensity){\n    float alpha = smoothstep(' +
        alphaStart.toFixed(8) +
        ', ' +
        alphaEnd.toFixed(8) +
        ', intensity);\n    return vec4(color*alpha, alpha);\n}'
    } else {
      output =
        'vec4 alphaFun(vec3 color, float intensity){\n    return vec4(color, 1.0);\n}'
    }
    this.shader = new Shader(this.gl, {
      vertex: vertexShaderBlit,
      fragment:
        fragmentShaderBlit +
        ('float linstep(float low, float high, float value){\n    return clamp((value-low)/(high-low), 0.0, 1.0);\n}\n\nfloat fade(float low, float high, float value){\n    float mid = (low+high)*0.5;\n    float range = (high-low)*0.5;\n    float x = 1.0 - clamp(abs(mid-value)/range, 0.0, 1.0);\n    return smoothstep(0.0, 1.0, x);\n}\n\n' +
          getColorFun +
          '\n' +
          output +
          '\n\nvoid main(){\n    float intensity = smoothstep(0.0, 1.0, texture2D(source, texcoord).r);\n    vec3 color = getColor(intensity);\n    gl_FragColor = alphaFun(color, intensity);\n}'),
    })
    if (this.width == null) {
      this.width = this.canvas.offsetWidth || 2
    }
    if (this.height == null) {
      this.height = this.canvas.offsetHeight || 2
    }
    this.canvas.width = this.width
    this.canvas.height = this.height
    this.gl.viewport(0, 0, this.width, this.height)
    this.quad = this.gl.createBuffer()
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.quad)
    quad = new Float32Array([
      -1, -1, 0, 1, 1, -1, 0, 1, -1, 1, 0, 1, -1, 1, 0, 1, 1, -1, 0, 1, 1, 1, 0,
      1,
    ])
    this.gl.bufferData(this.gl.ARRAY_BUFFER, quad, this.gl.STATIC_DRAW)
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, null)
    this.heights = new Heights(this, this.gl, this.width, this.height)
  }

  /**
   * Performs the adjust size operation on the heatmap WebGL resources.
   */
  WebGLHeatmap.prototype.adjustSize = function (this: Record<string, any>) {
    let canvasHeight, canvasWidth
    canvasWidth = this.canvas.offsetWidth || 2
    canvasHeight = this.canvas.offsetHeight || 2
    if (this.width !== canvasWidth || this.height !== canvasHeight) {
      this.gl.viewport(0, 0, canvasWidth, canvasHeight)
      this.canvas.width = canvasWidth
      this.canvas.height = canvasHeight
      this.width = canvasWidth
      this.height = canvasHeight
      return this.heights.resize(this.width, this.height)
    }
  }

  /**
   * Performs the display operation on the heatmap WebGL resources.
   */
  WebGLHeatmap.prototype.display = function (this: Record<string, any>) {
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.quad)
    this.gl.vertexAttribPointer(0, 4, this.gl.FLOAT, false, 0, 0)
    this.heights.nodeFront.bind(0)
    if (this.gradientTexture) {
      this.gradientTexture.bind(1)
    }
    this.shader.use().int('source', 0).int('gradientTexture', 1)
    return this.gl.drawArrays(this.gl.TRIANGLES, 0, 6)
  }

  /**
   * Updates the webgl-heatmap.
   */
  WebGLHeatmap.prototype.update = function (this: Record<string, any>) {
    return this.heights.update()
  }

  /**
   * Clears the webgl-heatmap.
   */
  WebGLHeatmap.prototype.clear = function (this: Record<string, any>) {
    return this.heights.clear()
  }

  /**
   * Performs the clamp operation on the heatmap WebGL resources.
   * @param min Lower bound.
   * @param max Upper bound.
   */
  WebGLHeatmap.prototype.clamp = function (
    this: Record<string, any>,
    min: number,
    max: number
  ) {
    if (min == null) {
      min = 0
    }
    if (max == null) {
      max = 1
    }
    return this.heights.clamp(min, max)
  }

  /**
   * Performs the multiply operation on the heatmap WebGL resources.
   * @param value Value to apply.
   */
  WebGLHeatmap.prototype.multiply = function (
    this: Record<string, any>,
    value: any
  ) {
    if (value == null) {
      value = 0.95
    }
    return this.heights.multiply(value)
  }

  /**
   * Performs the blur operation on the heatmap WebGL resources.
   */
  WebGLHeatmap.prototype.blur = function (this: Record<string, any>) {
    return this.heights.blur()
  }

  /**
   * Adds point for webgl-heatmap.
   * @param x Horizontal coordinate.
   * @param y Vertical coordinate.
   * @param size Display dimensions.
   * @param intensity Intensity.
   */
  WebGLHeatmap.prototype.addPoint = function (
    this: Record<string, any>,
    x: number,
    y: number,
    size: number,
    intensity: number
  ) {
    return this.heights.addPoint(x, y, size, intensity)
  }

  /**
   * Adds points for webgl-heatmap.
   * @param items Items.
   * @returns Results.
   */
  WebGLHeatmap.prototype.addPoints = function (
    this: Record<string, any>,
    items: any
  ) {
    let item, _i, _len, _results
    _results = []
    for (_i = 0, _len = items.length; _i < _len; _i++) {
      item = items[_i]
      _results.push(this.addPoint(item.x, item.y, item.size, item.intensity))
    }
    return _results
  }

  return WebGLHeatmap as unknown as new (
    ...args: Parameters<typeof WebGLHeatmap>
  ) => Record<string, any>
})()

/**
 * Initializes compatibility shims on first use and creates a WebGL heatmap.
 * @param params Canvas, gradient and intensity options.
 * @returns A heatmap bound to the requested canvas.
 */
export function createWebGLHeatmap(params: Record<string, any>) {
  if (!extensionsInitialized) {
    nukeVendorPrefix()
    textureFloatShims()
    extensionsInitialized = true
  }
  return new WebGLHeatmap(params)
}
