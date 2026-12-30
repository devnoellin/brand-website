import { onMounted, onUnmounted, ref, watch, type Ref } from 'vue'

/**
 * WebGL 2.5D 深度立體建築運鏡畫布（零外部模型負擔，保留 100% 實景建築光影）：
 * 以程序化建築景深場（前景岩岸湯池 → 中景檜木山莊 → 遠景山嵐群峰）驅動 UV 視差位移與微仰角透視推拉，
 * 隨捲動與游標進行絲滑 3D 環繞運鏡；若環境不支援 WebGL 則無縫降級為高清實景 <img>。
 */
export interface HeroDepthCanvasProps {
  imageSrc: string
  scrollProgress: number
  pointerX: number
  pointerY: number
}

const VERT_SRC = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    v_uv.y = 1.0 - v_uv.y;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`

const FRAG_SRC = `
  precision mediump float;
  uniform sampler2D u_tex;
  uniform vec2 u_res;
  uniform float u_imgAspect;
  uniform vec2 u_offset;
  uniform float u_zoom;
  uniform float u_tilt;
  varying vec2 v_uv;

  float estimateDepth(vec2 uv) {
    float ground = smoothstep(0.32, 0.96, uv.y);
    float villa = smoothstep(0.28, 0.62, uv.y) * smoothstep(0.95, 0.56, uv.y) *
      smoothstep(0.12, 0.45, uv.x) * smoothstep(0.98, 0.68, uv.x);
    float mountains = smoothstep(0.18, 0.48, uv.y) * 0.22;
    return clamp(ground * 0.72 + villa * 0.42 + mountains, 0.04, 1.0);
  }

  void main() {
    float viewAspect = u_res.x / max(1.0, u_res.y);
    vec2 coverUv = v_uv;
    if (viewAspect > u_imgAspect) {
      float scale = u_imgAspect / viewAspect;
      coverUv.y = (coverUv.y - 0.5) * scale + 0.5;
    } else {
      float scale = viewAspect / u_imgAspect;
      coverUv.x = (coverUv.x - 0.5) * scale + 0.5;
    }

    vec2 centered = coverUv - 0.5;
    float persp = 1.0 + centered.x * u_tilt * 0.14;
    vec2 zoomed = (centered / (u_zoom * persp)) + 0.5;

    float depth = estimateDepth(zoomed);
    vec2 displaced = zoomed + u_offset * (depth - 0.35);
    displaced = clamp(displaced, vec2(0.004), vec2(0.996));

    vec4 col = texture2D(u_tex, displaced);
    gl_FragColor = col;
  }
`

interface HeroWebglContext {
  gl: WebGLRenderingContext
  program: WebGLProgram
  texture: WebGLTexture
}

function compileShader(
  context: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = context.createShader(type)

  if (!shader) {
    return null
  }
  context.shaderSource(shader, source)
  context.compileShader(shader)
  if (!context.getShaderParameter(shader, context.COMPILE_STATUS)) {
    context.deleteShader(shader)

    return null
  }

  return shader
}

function createHeroWebglContext(canvas: HTMLCanvasElement): HeroWebglContext | null {
  const context = canvas.getContext('webgl', { alpha: false, antialias: true })

  if (!context) {
    return null
  }

  const vs = compileShader(context, context.VERTEX_SHADER, VERT_SRC)
  const fs = compileShader(context, context.FRAGMENT_SHADER, FRAG_SRC)

  if (!vs || !fs) {
    return null
  }

  const prog = context.createProgram()

  if (!prog) {
    return null
  }
  context.attachShader(prog, vs)
  context.attachShader(prog, fs)
  context.linkProgram(prog)
  if (!context.getProgramParameter(prog, context.LINK_STATUS)) {
    return null
  }

  const buffer = context.createBuffer()

  context.bindBuffer(context.ARRAY_BUFFER, buffer)
  context.bufferData(context.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), context.STATIC_DRAW)

  const posLoc = context.getAttribLocation(prog, 'a_pos')

  context.enableVertexAttribArray(posLoc)
  context.vertexAttribPointer(posLoc, 2, context.FLOAT, false, 0, 0)

  const tex = context.createTexture()

  if (!tex) {
    return null
  }
  context.bindTexture(context.TEXTURE_2D, tex)
  context.texParameteri(context.TEXTURE_2D, context.TEXTURE_WRAP_S, context.CLAMP_TO_EDGE)
  context.texParameteri(context.TEXTURE_2D, context.TEXTURE_WRAP_T, context.CLAMP_TO_EDGE)
  context.texParameteri(context.TEXTURE_2D, context.TEXTURE_MIN_FILTER, context.LINEAR)
  context.texParameteri(context.TEXTURE_2D, context.TEXTURE_MAG_FILTER, context.LINEAR)

  return { gl: context, program: prog, texture: tex }
}

function drawHeroDepthFrame(
  activeGl: HeroWebglContext,
  canvas: HTMLCanvasElement,
  imgAspect: number,
  props: HeroDepthCanvasProps
): void {
  const rect = canvas.getBoundingClientRect()
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const w = Math.max(1, Math.floor(rect.width * dpr))
  const h = Math.max(1, Math.floor(rect.height * dpr))

  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w
    canvas.height = h
  }

  const { gl, program } = activeGl

  gl.viewport(0, 0, w, h)
  gl.useProgram(program)

  const orbitT = Math.min(1, props.scrollProgress * 1.8)
  const offsetX = -0.022 + orbitT * 0.052 + props.pointerX * 0.018
  const offsetY = 0.014 - orbitT * 0.032 + props.pointerY * 0.012
  const zoom = 1.05 + orbitT * 0.14
  const tilt = (orbitT - 0.45) * 0.55 + props.pointerX * 0.25

  gl.uniform2f(gl.getUniformLocation(program, 'u_res'), w, h)
  gl.uniform1f(gl.getUniformLocation(program, 'u_imgAspect'), imgAspect)
  gl.uniform2f(gl.getUniformLocation(program, 'u_offset'), offsetX, offsetY)
  gl.uniform1f(gl.getUniformLocation(program, 'u_zoom'), zoom)
  gl.uniform1f(gl.getUniformLocation(program, 'u_tilt'), tilt)

  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
}

export function useHeroDepthCanvas(
  canvasRef: Ref<HTMLCanvasElement | null>,
  props: HeroDepthCanvasProps
) {
  const isWebglReady = ref(false)
  let webglCtx: HeroWebglContext | null = null
  let imgAspect = 16 / 9
  let rafId = 0
  let resizeObserver: ResizeObserver | null = null

  function renderFrame(): void {
    rafId = 0
    if (!webglCtx || !canvasRef.value) {
      return
    }
    drawHeroDepthFrame(webglCtx, canvasRef.value, imgAspect, props)
  }

  function scheduleRender(): void {
    if (!isWebglReady.value || rafId !== 0) {
      return
    }
    rafId = requestAnimationFrame(renderFrame)
  }

  function initWebGL(): void {
    const canvas = canvasRef.value

    if (!canvas) {
      return
    }
    webglCtx = createHeroWebglContext(canvas)
    if (!webglCtx) {
      return
    }

    const img = new Image()

    img.crossOrigin = 'anonymous'
    img.onload = () => {
      if (!webglCtx) {
        return
      }
      imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight)
      webglCtx.gl.bindTexture(webglCtx.gl.TEXTURE_2D, webglCtx.texture)
      webglCtx.gl.texImage2D(
        webglCtx.gl.TEXTURE_2D,
        0,
        webglCtx.gl.RGBA,
        webglCtx.gl.RGBA,
        webglCtx.gl.UNSIGNED_BYTE,
        img
      )
      isWebglReady.value = true
      scheduleRender()
    }
    img.src = props.imageSrc
  }

  watch(
    () => [props.scrollProgress, props.pointerX, props.pointerY],
    () => scheduleRender()
  )

  onMounted(() => {
    initWebGL()
    if (canvasRef.value) {
      resizeObserver = new ResizeObserver(() => scheduleRender())
      resizeObserver.observe(canvasRef.value)
    }
  })

  onUnmounted(() => {
    cancelAnimationFrame(rafId)
    resizeObserver?.disconnect()
  })

  return {
    isWebglReady,
  }
}
