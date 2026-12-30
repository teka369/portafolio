# Juan David Guarín Romero

Portafolio profesional en español. La portada presenta una escena de Three.js que responde al desplazamiento nativo. Las secciones, la navegación y los enlaces son HTML y siguen disponibles si no se puede iniciar WebGL 2.

## Desarrollo

Usa Node.js 24, la versión configurada en Vercel, y npm. El proyecto utiliza el App Router de Next.js.

```sh
npm ci
npm run dev
```

Para revisar la versión de producción y ejecutar las pruebas en Chromium, deja libre el puerto 3417.

```sh
npm run check
npx playwright install chromium
npm test
```

Se puede indicar un Chromium ya instalado con `CHROMIUM_PATH`. Las pruebas arrancan su propio servidor local y desactivan el proveedor de correo. Para probar manualmente el build se usa `npm start`.

## Dónde cambiar cada cosa

| Archivo o carpeta | Responsabilidad |
| --- | --- |
| `content/profile.ts` | Datos de contacto, navegación y herramientas. |
| `content/projects.ts` | Fichas, decisiones, tecnologías, recursos y destinos comprobados. El catálogo alimenta la interfaz y la ruta pública de lectura `GET /api/projects`. |
| `app/page.tsx` | Composición de la página y detección de la configuración del formulario al compilar. |
| `components/` | Navegación, presentación, galería con diálogo, perfil, contacto y arranque opcional de WebGL. |
| `app/globals.css`, `styles/` | Colores y controles comunes, portada y secciones. |
| `scene/journey.ts` | Paradas del recorrido, encuadre y trayectoria de cámara. |
| `scene/controller.ts` | Desplazamiento, cambios de tamaño, visibilidad de la pestaña y frecuencia de dibujo. |
| `scene/world.ts` | Cámara, reflejo del agua, segundo encuadre para el procesador y liberación de recursos gráficos. |
| `scene/landscape.ts`, `portal.ts`, `gallery.ts`, `processor.ts` | Geometría e iluminación de cada zona. Los materiales compartidos están en `scene/materials.ts`. |
| `tests/portfolio.spec.ts` | Navegación, casos, tamaños de pantalla, contacto, API y alternativas de visualización. |

Para añadir un proyecto, guarda su captura en `public/proyectos/` y crea una entrada de identificador único en el catálogo. Omite los enlaces que no estén activos. Al cambiar el orden de las secciones, conserva los identificadores y ajusta las paradas de cámara.

## Contacto

Sin configuración adicional, la página abre un borrador en la aplicación de correo del visitante. También se puede copiar la dirección. El formulario no confirma un envío hasta que el proveedor devuelve un identificador.

Para activar el envío directo configura una clave nueva de Resend en la variable de servidor `RESEND_API_KEY` y vuelve a compilar. En local se puede copiar `.env.example` a `.env.local`. El remitente de prueba de Resend solo sirve si la cuenta permite entregar al destinatario configurado. Para otro destinatario cambia el remitente de `app/api/contact/route.ts` por una dirección de un dominio verificado. Mantén las credenciales fuera de Git y del código del navegador.

## Rendimiento y accesibilidad

El navegador carga el módulo 3D de forma diferida. La preferencia de movimiento reducido, el ahorro de datos compatible y la falta de WebGL permiten usar imágenes WebP de la escena. La opción de pausa se recuerda en el dispositivo. El renderizador limita la resolución y, si detecta fotogramas lentos, deja de animar en reposo. Al cambiar la escena inicial, actualiza también las tres vistas estáticas de portada.

La galería se puede recorrer por botones o con un gesto horizontal. Escape cierra el menú y los diálogos. Los enlaces de navegación llevan a las secciones sin capturar la rueda, el teclado ni el desplazamiento táctil.

## Entrada y herramientas

La distancia desde el inicio hasta `#hero` controla el cristal y los cuatro saludos. El progreso va de −1 a 0 durante la entrada y de 0 a 4 desde la presentación hasta el contacto. El texto y sus puntos de aparición están en `components/welcome.tsx`. La cámara está en `scene/journey.ts` y las facetas del cristal en `scene/threshold.ts`. La entrada se puede saltar, recorrer en reversa y volver a ver desde el logotipo. Con movimiento reducido o sin JavaScript se muestra directamente la presentación.

`content/skills.ts` agrupa las tecnologías y los usos de cada asistente de IA. El ejemplo de prompt de Ventika está en `components/skills.tsx`. Para cambiar un ícono, su propiedad `mark` debe coincidir con un identificador del archivo local `public/stack.svg`. Este archivo incluye los créditos de Simple Icons y LobeHub Icons. Las imágenes estáticas `threshold.webp` y `threshold-mobile.webp` proceden del mismo modelo 3D de la entrada.
