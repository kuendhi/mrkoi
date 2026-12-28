export type LiquidRippleMode = 'radial' | 'sweep' | 'organic'

export type HeroLiquidRippleOptions = {
  slides: string[]
  mode?: LiquidRippleMode
  durationMs?: number
  autoplayMs?: number
  onSlideChange?: (index: number) => void
  onFallback?: (reason: string) => void
}

export type HeroLiquidRippleController = {
  goTo: (index: number, origin?: [number, number]) => void
  updateSlides: (slides: string[]) => void
  setPaused: (paused: boolean) => void
  isWebGLActive: () => boolean
  destroy: () => void
}

type TexEntry = {
  tex: WebGLTexture
  w: number
  h: number
}

const VERT_SRC = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`

const FRAG_SRC = `
precision mediump float;
varying vec2 vUv;

uniform sampler2D uTexFrom;
uniform sampler2D uTexTo;
uniform vec2 uResolution;
uniform vec2 uTexSizeFrom;
uniform vec2 uTexSizeTo;
uniform vec2 uOrigin;
uniform float uProgress;
uniform float uTime;
uniform float uMode;
uniform float uHoverBoost;

vec2 coverUv(vec2 uv, vec2 res, vec2 texSize) {
  vec2 s = res / max(texSize, vec2(1.0));
  float scale = max(s.x, s.y);
  vec2 newSize = texSize * scale;
  vec2 offset = (newSize - res) * 0.5 / newSize;
  return uv * (res / newSize) + offset;
}

float waveHeight(vec2 uv, float prog, vec2 orig) {
  float env = sin(prog * 3.14159265);
  if (uMode < 0.5) {
    float dist = distance(uv, orig);
    float ring = sin((dist - prog * 1.15) * 26.0) * exp(-dist * 3.2);
    float ring2 = sin((dist - prog * 0.9) * 16.0) * exp(-dist * 2.4);
    return (ring * 0.65 + ring2 * 0.35) * env;
  } else if (uMode < 1.5) {
    float band = (uv.x * 0.8 + uv.y * 0.2) - (prog * 1.5 - 0.25);
    float wave = sin(band * 22.0) * exp(-abs(band) * 4.5);
    return wave * env;
  } else {
    float n1 = sin(uv.x * 12.0 + uTime * 2.4) * cos(uv.y * 10.0 - uTime * 1.9);
    float n2 = sin((uv.x + uv.y) * 16.0 - prog * 8.0);
    return (n1 * 0.5 + n2 * 0.5) * env;
  }
}

void main() {
  float prog = clamp(uProgress, 0.0, 1.0);
  float env = sin(prog * 3.14159265);
  float amp = 0.032 * env + 0.008 * uHoverBoost;

  float h = waveHeight(vUv, prog, uOrigin);
  float hx = waveHeight(vUv + vec2(0.004, 0.0), prog, uOrigin);
  float hy = waveHeight(vUv + vec2(0.0, 0.004), prog, uOrigin);
  vec2 grad = vec2(hx - h, hy - h) * 14.0;

  vec2 disp = grad * amp;
  float rgbShift = 0.009 * env;

  vec2 uvFrom = coverUv(vUv + disp, uResolution, uTexSizeFrom);
  vec2 uvTo = coverUv(vUv - disp * 0.85, uResolution, uTexSizeTo);

  vec3 colFrom = vec3(
    texture2D(uTexFrom, clamp(uvFrom + vec2(rgbShift, 0.0), 0.0, 1.0)).r,
    texture2D(uTexFrom, clamp(uvFrom, 0.0, 1.0)).g,
    texture2D(uTexFrom, clamp(uvFrom - vec2(rgbShift, 0.0), 0.0, 1.0)).b
  );
  vec3 colTo = vec3(
    texture2D(uTexTo, clamp(uvTo + vec2(rgbShift, 0.0), 0.0, 1.0)).r,
    texture2D(uTexTo, clamp(uvTo, 0.0, 1.0)).g,
    texture2D(uTexTo, clamp(uvTo - vec2(rgbShift, 0.0), 0.0, 1.0)).b
  );

  float mixMask = smoothstep(0.12, 0.88, prog + h * 0.14);
  vec3 color = mix(colFrom, colTo, mixMask);

  vec3 normal = normalize(vec3(-grad.x, -grad.y, 1.0));
  vec3 lightDir = normalize(vec3(0.35, 0.55, 1.0));
  float spec = pow(max(dot(normal, lightDir), 0.0), 18.0) * 0.24 * env;
  color += vec3(1.0, 0.92, 0.88) * spec;

  gl_FragColor = vec4(color, 1.0);
}
`

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader {
  const shader = gl.createShader(type)
  if (!shader) throw new Error('Shader allocation failed')
  gl.shaderSource(shader, src)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader) || 'Shader compile error'
    gl.deleteShader(shader)
    throw new Error(info)
  }
  return shader
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    try {
      const targetUrl = new URL(src, window.location.origin)
      if (targetUrl.origin !== window.location.origin) {
        img.crossOrigin = 'anonymous'
      }
    } catch {
      // Relative URL on same origin
    }
    img.decoding = 'async'
    img.onload = async () => {
      if (typeof img.decode === 'function') {
        try {
          await img.decode()
        } catch {
          // Proceed if onload already succeeded
        }
      }
      resolve(img)
    }
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`))
    img.src = src
  })
}

export function createHeroLiquidRipple(
  container: HTMLElement,
  options: HeroLiquidRippleOptions
): HeroLiquidRippleController {
  let slides = options.slides.filter(Boolean)
  const mode: LiquidRippleMode =
    options.mode || ((container.dataset.hlrMode as LiquidRippleMode | undefined) ?? 'radial')
  const durationMs = options.durationMs ?? 1200
  const autoplayMs = options.autoplayMs ?? 5500

  let currentIdx = 0
  let targetIdx = 0
  let isAnimating = false
  let progress = 1
  let elapsedTime = 0
  let lastTime = 0
  let hoverBoost = 0
  let origin: [number, number] = [0.68, 0.48]
  let paused = false
  let isVisible = true
  let destroyed = false
  let webglEnabled = false
  let rafId: number | null = null
  let autoTimer: number | null = null
  let resizeTimer: number | null = null
  let idleInitTimer: number | null = null
  let slowFrameStart: number | null = null

  const reducedMotion =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const finePointer =
    typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

  const canvas = document.createElement('canvas')
  canvas.className = 'hlr-canvas'
  canvas.setAttribute('aria-hidden', 'true')

  const scrim = document.createElement('div')
  scrim.className = 'hlr-scrim'
  scrim.setAttribute('aria-hidden', 'true')

  let gl: WebGLRenderingContext | null = null
  let program: WebGLProgram | null = null
  let quadBuffer: WebGLBuffer | null = null
  const textures = new Map<string, TexEntry>()

  const modeFloat = mode === 'radial' ? 0 : mode === 'sweep' ? 1 : 2

  const clearAutoTimer = () => {
    if (autoTimer !== null) {
      window.clearTimeout(autoTimer)
      autoTimer = null
    }
  }

  const stopRaf = () => {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId)
      rafId = null
    }
  }

  const scheduleAutoplay = () => {
    clearAutoTimer()
    if (destroyed || paused || !isVisible || document.hidden || slides.length <= 1 || isAnimating) {
      return
    }
    autoTimer = window.setTimeout(() => {
      if (!destroyed && !paused && isVisible && !document.hidden && slides.length > 1) {
        goTo((currentIdx + 1) % slides.length)
      }
    }, autoplayMs)
  }

  const disableWebGL = (reason: string) => {
    webglEnabled = false
    stopRaf()
    isAnimating = false
    container.classList.remove('hlr-active')
    canvas.remove()
    scrim.remove()
    options.onFallback?.(reason)
    scheduleAutoplay()
  }

  const uploadTexture = (src: string, img: HTMLImageElement): TexEntry | null => {
    if (!gl || destroyed) return null
    const existing = textures.get(src)
    if (existing) return existing
    try {
      const tex = gl.createTexture()
      if (!tex) return null
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
      const entry = { tex, w: img.naturalWidth || 1280, h: img.naturalHeight || 720 }
      textures.set(src, entry)
      return entry
    } catch {
      return null
    }
  }

  const ensureTexture = async (src: string): Promise<TexEntry | null> => {
    if (!src) return null
    const cached = textures.get(src)
    if (cached) return cached
    try {
      const img = await loadImageElement(src)
      return uploadTexture(src, img)
    } catch {
      return null
    }
  }

  const syncCanvasSize = () => {
    if (!gl || !webglEnabled || destroyed) return
    const rect = container.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return
    const isMobile = window.innerWidth <= 768
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 1.75)
    const w = Math.round(rect.width * dpr)
    const h = Math.round(rect.height * dpr)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
      gl.viewport(0, 0, w, h)
    }
  }

  const drawFrame = () => {
    if (!gl || !program || !webglEnabled || destroyed) return
    const fromSrc = slides[currentIdx]
    const toSrc = slides[targetIdx] ?? fromSrc
    const fromTex = textures.get(fromSrc)
    const toTex = textures.get(toSrc) ?? fromTex
    if (!fromTex || !toTex) return

    gl.useProgram(program)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, fromTex.tex)
    gl.uniform1i(gl.getUniformLocation(program, 'uTexFrom'), 0)

    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, toTex.tex)
    gl.uniform1i(gl.getUniformLocation(program, 'uTexTo'), 1)

    gl.uniform2f(gl.getUniformLocation(program, 'uResolution'), canvas.width, canvas.height)
    gl.uniform2f(gl.getUniformLocation(program, 'uTexSizeFrom'), fromTex.w, fromTex.h)
    gl.uniform2f(gl.getUniformLocation(program, 'uTexSizeTo'), toTex.w, toTex.h)
    gl.uniform2f(gl.getUniformLocation(program, 'uOrigin'), origin[0], origin[1])
    gl.uniform1f(gl.getUniformLocation(program, 'uProgress'), progress)
    gl.uniform1f(gl.getUniformLocation(program, 'uTime'), elapsedTime)
    gl.uniform1f(gl.getUniformLocation(program, 'uMode'), modeFloat)
    gl.uniform1f(gl.getUniformLocation(program, 'uHoverBoost'), hoverBoost)

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }

  const tick = (now: number) => {
    if (destroyed || !webglEnabled || !isVisible || document.hidden) {
      stopRaf()
      return
    }
    if (lastTime === 0) lastTime = now
    const rawDelta = now - lastTime
    const dt = Math.min(rawDelta / 1000, 0.05)
    lastTime = now
    elapsedTime += dt

    if (isAnimating) {
      if (rawDelta > 44) {
        if (slowFrameStart === null) slowFrameStart = now
        else if (now - slowFrameStart > 1800) {
          disableWebGL('low-fps-watchdog')
          return
        }
      } else {
        slowFrameStart = null
      }

      progress = Math.min(1, progress + (dt * 1000) / durationMs)
      hoverBoost = Math.max(0, hoverBoost - dt * 1.5)
      drawFrame()

      if (progress >= 1) {
        currentIdx = targetIdx
        isAnimating = false
        slowFrameStart = null
        stopRaf()
        scheduleAutoplay()
        return
      }
      rafId = window.requestAnimationFrame(tick)
    } else if (hoverBoost > 0.01) {
      hoverBoost = Math.max(0, hoverBoost - dt * 2.2)
      drawFrame()
      if (hoverBoost > 0.01) {
        rafId = window.requestAnimationFrame(tick)
      } else {
        stopRaf()
      }
    } else {
      stopRaf()
    }
  }

  const startLoop = () => {
    if (rafId === null && webglEnabled && isVisible && !document.hidden) {
      lastTime = 0
      rafId = window.requestAnimationFrame(tick)
    }
  }

  const goTo = (index: number, nextOrigin?: [number, number]) => {
    if (destroyed || slides.length === 0) return
    const normalized = ((index % slides.length) + slides.length) % slides.length
    if (nextOrigin) origin = nextOrigin
    clearAutoTimer()

    if (normalized === currentIdx && !isAnimating) {
      scheduleAutoplay()
      return
    }

    if (!webglEnabled || !textures.has(slides[normalized])) {
      currentIdx = normalized
      targetIdx = normalized
      isAnimating = false
      options.onSlideChange?.(normalized)
      scheduleAutoplay()
      return
    }

    if (isAnimating) {
      currentIdx = targetIdx
    }
    targetIdx = normalized
    progress = 0
    isAnimating = true
    options.onSlideChange?.(normalized)
    startLoop()
  }

  const buildProgram = (): boolean => {
    if (!gl) return false
    try {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC)
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC)
      const prog = gl.createProgram()
      if (!prog) return false
      gl.attachShader(prog, vs)
      gl.attachShader(prog, fs)
      gl.linkProgram(prog)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        gl.deleteProgram(prog)
        return false
      }
      program = prog

      quadBuffer = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer)
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
      const loc = gl.getAttribLocation(program, 'aPos')
      gl.enableVertexAttribArray(loc)
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
      return true
    } catch {
      return false
    }
  }

  const initWebGL = async () => {
    if (destroyed || reducedMotion || slides.length === 0) {
      scheduleAutoplay()
      return
    }

    const context = canvas.getContext('webgl', {
      alpha: false,
      depth: false,
      stencil: false,
      antialias: false,
      premultipliedAlpha: false,
      preserveDrawingBuffer: false,
      powerPreference: 'default',
    })
    if (!context) {
      disableWebGL('webgl-unsupported')
      return
    }

    gl = context
    if (!buildProgram()) {
      disableWebGL('shader-compile-failed')
      return
    }

    container.prepend(scrim)
    container.prepend(canvas)
    webglEnabled = true
    syncCanvasSize()

    const first = await ensureTexture(slides[0])
    if (!first || destroyed) {
      disableWebGL('first-texture-failed')
      return
    }
    if (slides[1]) {
      await ensureTexture(slides[1])
    }

    container.classList.add('hlr-active')
    progress = 1
    targetIdx = currentIdx
    drawFrame()
    scheduleAutoplay()

    const preloadRest = async () => {
      for (let i = 2; i < slides.length; i++) {
        if (destroyed || !webglEnabled) break
        await ensureTexture(slides[i])
      }
    }
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(() => void preloadRest(), { timeout: 2000 })
    } else {
      window.setTimeout(() => void preloadRest(), 300)
    }
  }

  const onPointerMove = (e: PointerEvent) => {
    const rect = container.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return
    const x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
    const y = Math.min(1, Math.max(0, 1 - (e.clientY - rect.top) / rect.height))
    origin = [x, y]
    if (finePointer && webglEnabled && !isAnimating && isVisible && !document.hidden) {
      hoverBoost = 0.55
      startLoop()
    }
  }

  const onPointerDown = (e: PointerEvent) => {
    const rect = container.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return
    origin = [
      Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
      Math.min(1, Math.max(0, 1 - (e.clientY - rect.top) / rect.height)),
    ]
  }

  const onVisibilityChange = () => {
    if (document.hidden) {
      stopRaf()
      clearAutoTimer()
    } else {
      lastTime = 0
      if (isAnimating || hoverBoost > 0.01) startLoop()
      else scheduleAutoplay()
    }
  }

  const onContextLost = (e: Event) => {
    e.preventDefault()
    stopRaf()
    container.classList.remove('hlr-active')
  }

  const onContextRestored = async () => {
    if (destroyed || !gl) return
    textures.clear()
    if (buildProgram()) {
      await ensureTexture(slides[currentIdx])
      container.classList.add('hlr-active')
      drawFrame()
      scheduleAutoplay()
    }
  }

  const io = new IntersectionObserver(
    (entries) => {
      const visible = entries.some((entry) => entry.isIntersecting)
      isVisible = visible
      if (!visible) {
        stopRaf()
        clearAutoTimer()
      } else {
        lastTime = 0
        if (isAnimating) startLoop()
        else scheduleAutoplay()
      }
    },
    { threshold: 0.05 }
  )
  io.observe(container)

  const ro = new ResizeObserver(() => {
    if (resizeTimer !== null) window.clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(() => {
      syncCanvasSize()
      if (webglEnabled && !isAnimating) drawFrame()
    }, 120)
  })
  ro.observe(container)

  container.addEventListener('pointermove', onPointerMove, { passive: true })
  container.addEventListener('pointerdown', onPointerDown, { passive: true })
  document.addEventListener('visibilitychange', onVisibilityChange)
  canvas.addEventListener('webglcontextlost', onContextLost)
  canvas.addEventListener('webglcontextrestored', onContextRestored)

  if (typeof window.requestIdleCallback === 'function') {
    idleInitTimer = window.requestIdleCallback(() => void initWebGL(), { timeout: 500 })
  } else {
    idleInitTimer = window.setTimeout(() => void initWebGL(), 150)
  }

  return {
    goTo,
    updateSlides: (nextSlides: string[]) => {
      slides = nextSlides.filter(Boolean)
      if (currentIdx >= slides.length) currentIdx = 0
      if (targetIdx >= slides.length) targetIdx = 0
    },
    setPaused: (nextPaused: boolean) => {
      paused = nextPaused
      if (paused) clearAutoTimer()
      else scheduleAutoplay()
    },
    isWebGLActive: () => webglEnabled,
    destroy: () => {
      destroyed = true
      stopRaf()
      clearAutoTimer()
      if (resizeTimer !== null) window.clearTimeout(resizeTimer)
      if (idleInitTimer !== null) {
        if (typeof window.cancelIdleCallback === 'function') {
          window.cancelIdleCallback(idleInitTimer)
        } else {
          window.clearTimeout(idleInitTimer)
        }
      }
      io.disconnect()
      ro.disconnect()
      container.removeEventListener('pointermove', onPointerMove)
      container.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      canvas.removeEventListener('webglcontextlost', onContextLost)
      canvas.removeEventListener('webglcontextrestored', onContextRestored)

      if (gl) {
        for (const entry of textures.values()) gl.deleteTexture(entry.tex)
        textures.clear()
        if (quadBuffer) gl.deleteBuffer(quadBuffer)
        if (program) gl.deleteProgram(program)
      }
      container.classList.remove('hlr-active')
      canvas.remove()
      scrim.remove()
    },
  }
}
