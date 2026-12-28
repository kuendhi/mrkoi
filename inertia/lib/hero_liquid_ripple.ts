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

uniform vec2 uResolution;
uniform vec2 uOrigin;
uniform float uProgress;
uniform float uTime;
uniform float uMode;
uniform float uHoverBoost;
uniform float uSlideSeed;

float waveHeight(vec2 p, float prog, vec2 orig) {
  float env = sin(prog * 3.14159265);
  float base =
    sin(p.x * 5.5 + uTime * 0.9 + uSlideSeed) * cos(p.y * 4.5 - uTime * 0.7) * 0.16 +
    sin((p.x - p.y) * 7.2 - uTime * 1.1) * 0.1;

  if (uMode < 0.5) {
    float dist = distance(p, orig);
    float r1 = sin((dist - prog * 1.25) * 24.0) * exp(-dist * 2.6);
    float r2 = sin((dist - prog * 0.95) * 14.0) * exp(-dist * 1.9);
    return base + (r1 * 0.65 + r2 * 0.35) * env;
  } else if (uMode < 1.5) {
    float band = (p.x * 0.8 + p.y * 0.25) - (prog * 1.5 - 0.25);
    return base + sin(band * 20.0) * exp(-abs(band) * 4.0) * env;
  } else {
    float o = sin(p.x * 11.0 + uTime * 2.1) * cos(p.y * 9.0 - uTime * 1.7);
    return base + o * env;
  }
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = vec2(vUv.x * aspect, vUv.y);
  vec2 orig = vec2(uOrigin.x * aspect, uOrigin.y);

  float prog = clamp(uProgress, 0.0, 1.0);
  float env = sin(prog * 3.14159265);
  float amp = 1.0 + 0.55 * env + 0.25 * uHoverBoost;

  float h = waveHeight(p, prog, orig) * amp;
  float hx = waveHeight(p + vec2(0.008, 0.0), prog, orig) * amp;
  float hy = waveHeight(p + vec2(0.0, 0.008), prog, orig) * amp;
  vec2 grad = vec2(hx - h, hy - h) * 16.0;

  // Abstract dark koi-pond water palette (deep obsidian -> midnight navy -> crimson reflection)
  vec3 deepWater = vec3(0.024, 0.018, 0.032);
  vec3 pondBlue = vec3(0.045, 0.085, 0.145);
  vec3 crimsonGlow = vec3(0.32, 0.035, 0.055);

  float depthMix = clamp(0.45 + 0.35 * sin(p.x * 2.1 + p.y * 1.7 + h * 1.6), 0.0, 1.0);
  vec3 water = mix(deepWater, pondBlue, depthMix);

  float crimsonZone = smoothstep(1.15, 0.05, distance(vUv, vec2(0.75, 0.52)));
  water = mix(water, crimsonGlow, crimsonZone * (0.28 + 0.22 * env));

  // Subtle caustics & specular water highlights on ripple crests
  vec3 normal = normalize(vec3(-grad.x, -grad.y, 1.0));
  vec3 lightDir = normalize(vec3(0.38, 0.62, 1.0));
  float spec = pow(max(dot(normal, lightDir), 0.0), 22.0);
  float caustic = smoothstep(0.38, 0.92, abs(sin((p.x + grad.x * 0.4) * 8.5) * cos((p.y + grad.y * 0.4) * 8.5)));

  vec3 color = water;
  color += vec3(0.95, 0.25, 0.22) * spec * (0.26 + 0.34 * env);
  color += vec3(0.45, 0.72, 0.95) * caustic * (0.06 + 0.08 * env);

  // Subtle RGB shimmer only at peak transition
  float shimmer = 0.03 * env * spec;
  color.r += shimmer;
  color.b += shimmer * 0.4;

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

    gl.useProgram(program)
    gl.uniform2f(gl.getUniformLocation(program, 'uResolution'), canvas.width, canvas.height)
    gl.uniform2f(gl.getUniformLocation(program, 'uOrigin'), origin[0], origin[1])
    gl.uniform1f(gl.getUniformLocation(program, 'uProgress'), progress)
    gl.uniform1f(gl.getUniformLocation(program, 'uTime'), elapsedTime)
    gl.uniform1f(gl.getUniformLocation(program, 'uMode'), modeFloat)
    gl.uniform1f(gl.getUniformLocation(program, 'uHoverBoost'), hoverBoost)
    gl.uniform1f(gl.getUniformLocation(program, 'uSlideSeed'), targetIdx * 1.7)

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

    if (!webglEnabled) {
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

  const initWebGL = () => {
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

    container.classList.add('hlr-active')
    progress = 1
    targetIdx = currentIdx
    drawFrame()
    scheduleAutoplay()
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

  const onContextRestored = () => {
    if (destroyed || !gl) return
    if (buildProgram()) {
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
    idleInitTimer = window.requestIdleCallback(() => initWebGL(), { timeout: 500 })
  } else {
    idleInitTimer = window.setTimeout(() => initWebGL(), 150)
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
        if (quadBuffer) gl.deleteBuffer(quadBuffer)
        if (program) gl.deleteProgram(program)
      }
      container.classList.remove('hlr-active')
      canvas.remove()
      scrim.remove()
    },
  }
}
