import { chapters, ease, progressAt } from './journey'
import type { createWorld } from './world'

type World = ReturnType<typeof createWorld>

export function runJourney(canvas: HTMLCanvasElement, world: World, fallback: () => void) {
  const sections = chapters.map((id) => document.getElementById(id)!)
  const anchors = Array.from(document.querySelectorAll<HTMLElement>('main > section, #ia'))
  const root = document.documentElement
  const slot = document.getElementById('processor')!
  const fine = matchMedia('(pointer:fine)')
  const started = performance.now()
  const playEntry = window.scrollY < 5
  let starts: number[] = []
  let progress = 0,
    target = 0,
    frame = 0,
    last = 0,
    quality = 1
  let x = 0,
    y = 0,
    px = 0,
    py = 0,
    seconds = 0,
    slowFrames = 0,
    resting = false
  let disposed = false

  function schedule() {
    if (!disposed && !document.hidden && !frame) frame = requestAnimationFrame(render)
  }
  function scroll() {
    target = progressAt(Math.max(0, window.scrollY), starts)
    schedule()
  }
  function resize() {
    starts = sections.map((s) => s.offsetTop)
    world.resize(quality)
    scroll()
  }
  function pointer(e: PointerEvent) {
    if (progress > 0.99 || !fine.matches || e.pointerType !== 'mouse' || resting) return
    x = e.clientX / innerWidth - 0.5
    y = 0.5 - e.clientY / innerHeight
    schedule()
  }
  function visibility() {
    last = 0
    if (document.hidden) {
      cancelAnimationFrame(frame)
      frame = 0
    } else schedule()
  }
  function render(now: number) {
    frame = 0
    const delta = last ? now - last : 0
    const moving = Math.abs(target - progress) > 0.0004
    const intro = playEntry && target < -0.94 ? 1 - ease(0, 1650, now - started) : 0
    const interval = moving || intro > 0 ? 0 : fine.matches ? 32 : 48
    if (last && delta < interval - 1) return schedule()
    if (!resting && delta > 76 && ++slowFrames >= 2) {
      // On slower GPUs, prefer rendering on scroll to a constant idle loop.
      resting = true
      quality = 0.75
      world.resize(quality)
      slowFrames = 0
    }
    last = now
    seconds += Math.min(delta, 70) / 1000
    const mix = 1 - Math.exp(-delta / 56)
    const jump = Math.abs(target - progress) >= 0.8 || (target >= 0 && progress < 0)
    progress = moving && !resting && !jump ? progress + (target - progress) * mix : target
    px += (x - px) * mix
    py += (y - py) * mix
    const bounds = target > 1.9 && target < 3.96 ? slot.getBoundingClientRect() : undefined
    try {
      world.draw({
        progress,
        time: seconds,
        pointerX: px,
        pointerY: py,
        intro: resting ? 0 : intro,
        slot: bounds,
      })
    } catch {
      fallback()
      return
    }
    const opening = String(ease(0, 0.41, progress))
    if (root.style.getPropertyValue('--opening') !== opening)
      root.style.setProperty('--opening', opening)
    if (root.dataset.scene !== 'ready') root.dataset.scene = 'ready'
    if (
      !resting &&
      (progress < 0.98 || moving || intro > 0 || Math.abs(px - x) + Math.abs(py - y) > 0.005)
    )
      schedule()
    else last = 0
  }

  // Keep a deep link or an already visible section in place when the optional
  // travel distance is inserted or removed. Also works without scroll anchoring.
  function layout(active: boolean) {
    const current = anchors.findLast((s) => s.getBoundingClientRect().top <= innerHeight * 0.35)
    const top = current?.getBoundingClientRect().top
    if (active) root.dataset.scene = 'loading'
    else delete root.dataset.scene
    if (current && current !== sections[0] && top !== undefined) {
      const shift = current.getBoundingClientRect().top - top
      if (Math.abs(shift) > 1) window.scrollBy({ top: shift, behavior: 'instant' })
    }
  }
  layout(true)
  resize()
  progress = target
  const observer = new ResizeObserver(resize)
  sections.forEach((s) => observer.observe(s))
  window.addEventListener('resize', resize)
  window.addEventListener('scroll', scroll, { passive: true })
  window.addEventListener('pointermove', pointer, { passive: true })
  document.addEventListener('visibilitychange', visibility)
  return () => {
    disposed = true
    cancelAnimationFrame(frame)
    observer.disconnect()
    window.removeEventListener('resize', resize)
    window.removeEventListener('scroll', scroll)
    window.removeEventListener('pointermove', pointer)
    document.removeEventListener('visibilitychange', visibility)
    root.style.removeProperty('--opening')
    layout(false)
    world.dispose()
  }
}
