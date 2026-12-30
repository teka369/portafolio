// Positions are measured in the document instead of assuming equal-height screens.
export const chapters = ['hero', 'projects', 'about', 'skills', 'contact'] as const
export type Chapter = (typeof chapters)[number]

export function progressAt(y: number, starts: number[]) {
  const last = starts.length - 1
  if (y >= starts[last]) return last
  const i = Math.max(0, starts.findIndex((s) => s > y) - 1)
  return i + Math.max(0, y - starts[i]) / Math.max(1, starts[i + 1] - starts[i])
}

export function ease(a: number, b: number, value: number) {
  const t = Math.min(1, Math.max(0, (value - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export function shot(progress: number, aspect: number, small: boolean, intro: number) {
  const through = ease(0.02, 0.97, progress)
  const centered = ease(0.04, 0.61, progress)
  const x = small ? 0.5 : 0.723
  const y = small ? 0.735 : 0.464
  const radius = small ? Math.min(0.187, 0.415 * aspect) : Math.min(0.338, 0.21 * aspect)
  const initialHeight = 3.23 / radius
  const exit = ease(3, 4, progress)
  const depth = 10 - 21 * through - Math.max(0, progress - 1) * 10 - exit * 7
  const height = initialHeight + (9.2 - initialHeight) * through
  const elevation = 2.04 + Math.sin(through * Math.PI) * 1.33 + 0.45 * through
  return {
    z: depth + intro * 2.3,
    y: elevation,
    fov: (2 * Math.atan(height / 20) * 180) / Math.PI,
    offsetX: (0.5 - x) * (1 - centered),
    offsetY: (0.5 - y + (elevation - 2.8) / height) * (1 - centered),
    open: ease(0.18, 0.45, progress),
    inside: ease(0.47, 0.78, progress) * (1 - ease(3.36, 3.88, progress)),
  }
}
