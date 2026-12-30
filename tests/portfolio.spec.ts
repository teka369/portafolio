import { test, expect } from '@playwright/test'
import { projects } from '../content/projects'
import { arrival, chapters, progressAt, shot } from '../scene/journey'

test('la cámara cruza el portal en orden y compensa las alturas reales', () => {
  const stops = [0, 1400, 2400, 3440, 5000]
  expect(progressAt(-12, stops)).toBe(0)
  expect(progressAt(1900, stops)).toBe(1.5)
  expect(progressAt(5500, stops)).toBe(4)
  for (const aspect of [0.46, 1, 1.8]) {
    const path = Array.from({ length: 101 }, (_, i) => shot(i * 0.04, aspect, aspect < 0.8))
    expect(path[0].z).toBeGreaterThan(0)
    expect(path[25].z).toBeLessThan(0)
    expect(path.every((v, i) => !i || path[i - 1].z >= v.z)).toBe(true)
    expect(path[100].z).toBeLessThan(-41)
  }
})

test('la entrada se une a la portada sin saltos ni retrocesos', () => {
  const stops = [1200, 2600, 3500]
  expect(progressAt(0, stops)).toBe(-1)
  expect(progressAt(600, stops)).toBe(-0.5)
  expect(progressAt(1200, stops)).toBe(0)
  for (const ratio of [0.46, 1, 1.78, 2.2]) {
    const path = Array.from({ length: 101 }, (_, i) => arrival(ratio, ratio < 0.8, i / 100, 0))
    expect(path.every((v, i) => !i || v.z <= path[i - 1].z)).toBe(true)
    const hero = shot(0, ratio, ratio < 0.8)
    const last = path[100]
    for (const k of ['z', 'y', 'fov', 'offsetX', 'offsetY'] as const)
      expect(last[k]).toBeCloseTo(hero[k], 6)
  }
})

test('la foto conserva el color, el stack y el ejemplo de IA son navegables', async ({ page }) => {
  await page.goto('/#about')
  const portrait = page.locator('.portrait img')
  await expect(portrait).toHaveCSS('filter', 'none')
  await expect
    .poll(() => portrait.evaluate((el: HTMLImageElement) => el.naturalWidth))
    .toBeGreaterThan(0)
  await expect(page.locator('#welcome')).toBeHidden()
  await page.getByRole('link', { name: 'Habilidades' }).click()
  for (const name of ['PostgreSQL', 'Next.js', 'Docker', 'React', 'TypeScript', 'NestJS']) {
    await expect(page.locator('#skills').getByText(name, { exact: true })).toBeVisible()
  }
  await page.getByRole('link', { name: 'Cómo uso la IA' }).click()
  await expect(page).toHaveURL(/#ia$/)
  await expect(page.locator('#ia h3')).toBeInViewport()
  await expect(page.locator('#ia dt')).toHaveText(['ChatGPT', 'Claude', 'Grok', 'Gemini'])
  const toggle = page.locator('#ia summary')
  await toggle.focus()
  await toggle.press('Enter')
  await expect(page.getByText('Ventika · Ventas sin conexión')).toBeVisible()
  await toggle.press('Space')
  await expect(page.getByText('Ventika · Ventas sin conexión')).toBeHidden()
})

test('cuatro proyectos, diálogo de detalle, foco y navegación circular', async ({ page }) => {
  await page.goto('/#projects')
  await expect(page.locator('h1')).toContainText('Juan David')
  await expect(page.locator('a[href*="games"]')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Activar animación 3D' })).toBeVisible()
  await expect(page.locator('html')).not.toHaveAttribute('data-scene', 'ready')
  const next = page.getByRole('button', { name: 'Proyecto siguiente' })
  const open = page.getByRole('button', { name: 'Ver caso', exact: true })
  for (const project of projects) {
    await expect(page.getByRole('heading', { name: project.name, exact: true })).toBeVisible()
    await open.click()
    const dialog = page.getByRole('dialog', { name: project.name })
    await expect(dialog).toBeVisible()
    await expect(dialog.locator('li')).toHaveCount(project.decisions.length)
    await expect
      .poll(() => dialog.locator('img').evaluate((el: HTMLImageElement) => el.naturalWidth))
      .toBeGreaterThan(0)
    await page.keyboard.press('Escape')
    await expect(open).toBeFocused()
    await next.click()
  }
  await expect(page.getByRole('heading', { name: projects[0].name })).toBeVisible()
})

for (const [width, height] of [
  [320, 568],
  [390, 844],
  [768, 1024],
  [1024, 768],
  [1440, 900],
  [852, 393],
]) {
  test('navegación y límites del contenido en ' + width + '×' + height, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready)
    const mobile = width <= 760
    if (mobile) {
      await page.getByRole('button', { name: 'Abrir menú' }).click()
      await expect(page.getByRole('navigation')).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(page.getByRole('navigation')).toBeHidden()
      await page.getByRole('button', { name: 'Abrir menú' }).click()
    }
    await page.getByRole('link', { name: 'Habilidades', exact: true }).click()
    await expect(page).toHaveURL(/#skills$/)
    await expect(page.locator('#skills h2')).toBeInViewport()
    await page.getByRole('link', { name: 'Hablemos', exact: true }).click()
    await expect(page.locator('#contact h2')).toBeInViewport()
    await expect(page.getByRole('link', { name: 'GitHub', exact: true }).last()).toHaveAttribute(
      'href',
      'https://github.com/teka369',
    )
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    )
    for (const id of chapters) {
      expect(await page.locator('#' + id).evaluate((el) => el.scrollWidth)).toBeLessThanOrEqual(
        width,
      )
    }
    await page.getByRole('link', { name: 'Volver arriba' }).click()
    await expect(page.locator('h1')).toBeInViewport()
  })
}

test('la API publica solo el catálogo y rechaza entradas incorrectas', async ({ request }) => {
  const result = await request.get('/api/projects')
  expect(result.ok()).toBeTruthy()
  expect((await result.json()).map((p: { id: string }) => p.id)).toEqual(projects.map((p) => p.id))
  for (const data of [
    {},
    { nombre: ' ', email: 'test@example.com', mensaje: 'Hola' },
    { nombre: 'Test', email: 'mal', mensaje: 'Hola' },
    { nombre: 'Test', email: 'test@example.com', mensaje: 'X'.repeat(2001) },
  ]) {
    expect((await request.post('/api/contact', { data })).status()).toBe(400)
  }
  const message = { nombre: 'Test', email: 'test@example.com', mensaje: 'Hola' }
  expect(
    (
      await request.post('/api/contact', {
        data: message,
        headers: { Origin: 'https://example.org' },
      })
    ).status(),
  ).toBe(403)
  expect((await request.post('/api/contact', { data: message })).status()).toBe(503)
  expect((await request.get('/games')).status()).toBe(404)
})

test('el contacto conserva lo escrito y no confirma un envío sin proveedor', async ({ page }) => {
  await page.goto('/#contact')
  await page.getByLabel('Nombre', { exact: true }).fill('Juan')
  await page.getByLabel('Correo', { exact: true }).fill('test@example.com')
  await page.getByLabel('Mensaje', { exact: true }).fill('Proyecto A & B')
  await page.route('**/api/contact', (route) =>
    route.fulfill({ status: 503, json: { error: 'Sin proveedor' } }),
  )
  await page.getByRole('button', { name: /Preparar correo|Enviar mensaje/ }).click()
  await expect(page.getByRole('link', { name: 'Abrir mi correo' })).toHaveAttribute(
    'href',
    /^mailto:.+Proyecto%20A%20%26%20B/,
  )
  await expect(page.getByLabel('Mensaje', { exact: true })).toHaveValue('Proyecto A & B')
  await expect(page.getByText('Mensaje enviado.', { exact: false })).toHaveCount(0)
})

test('sin WebGL se mantienen el acceso a proyectos y la navegación', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() =>
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null }),
  )
  await page.goto('/')
  await expect(page.locator('#welcome').getByText('Saltar intro')).toHaveCount(0)
  await page.evaluate(() => document.getElementById('hero')!.scrollIntoView({ behavior: 'instant' }))
  await page.getByRole('link', { name: 'Ver proyectos', exact: true }).click()
  await expect(page.locator('#projects-heading')).toBeInViewport()
  await expect(page.locator('canvas')).toHaveCSS('opacity', '0')
})

test('WebGL se activa, responde al desplazamiento y se puede apagar', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const failures: string[] = []
  page.on('pageerror', (error) => failures.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error' && message.text().includes('THREE'))
      failures.push(message.text())
  })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const html = page.locator('html')
  await expect(html).toHaveAttribute('data-scene', 'ready', { timeout: 15000 })
  const identity = page.locator('h1')
  await expect(identity).toBeHidden()
  const lines = page.locator('.greeting')
  await expect(lines).toHaveText([
    'Hola.',
    '¿Cómo te va?',
    '¿Listo para conocerme?',
    'Vamos a entrar.',
  ])
  const advance = page.getByRole('button', { name: 'Avanzar en la introducción' })
  for (let i = 0; i < 4; i++) {
    await advance.click()
    await expect(lines.nth(i)).toHaveCSS('opacity', '1', { timeout: 10000 })
    await expect(identity).toBeHidden()
  }
  await advance.click()
  await expect(identity).toBeInViewport()
  await expect(identity).toBeVisible()
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await expect(identity).toBeHidden()
  await expect(page.locator('#welcome').getByText('Saltar intro')).toHaveCount(0)
  await page.evaluate(() => document.getElementById('hero')!.scrollIntoView({ behavior: 'instant' }))
  await expect(identity).toBeInViewport()
  await page.evaluate(() =>
    document.querySelector('#projects')!.scrollIntoView({ behavior: 'instant' }),
  )
  await expect
    .poll(() => html.evaluate((el) => el.style.getPropertyValue('--opening')), { timeout: 15000 })
    .toBe('1')
  await page.getByRole('button', { name: 'Pausar animación 3D' }).click()
  await expect(page.getByRole('button', { name: 'Activar animación 3D' })).toBeVisible()
  await expect(page.locator('#projects-heading')).toBeInViewport()
  expect(failures).toEqual([])
})

test('los enlaces profundos conservan la sección al cargar el entorno 3D', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/#contact')
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'ready', { timeout: 15000 })
  await expect(page.locator('#contact-heading')).toBeInViewport()
  await page.getByRole('button', { name: 'Pausar animación 3D' }).click()
  await expect(page.locator('#contact-heading')).toBeInViewport()
})

test('la portada y los casos principales se pueden leer sin JavaScript', async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false })
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  for (const item of projects) {
    await expect(page.getByRole('heading', { name: item.name, exact: true })).toBeVisible()
  }
  await expect(page.locator('a[href^="mailto:"]')).toBeVisible()
  await page.close()
})
