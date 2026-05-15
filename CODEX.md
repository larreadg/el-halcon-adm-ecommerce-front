# CODEX

## Proyecto

- Nombre: `el-halcon-adm-ecommerce-front`
- Stack: Angular 21 con componentes standalone, PrimeNG 21, PrimeFlex 4, RxJS 7
- Objetivo: panel de administración para productos, marcas y etiquetas de El Halcón
- Idioma del proyecto: español
- Modo de change detection: zoneless

## Regla de idioma

- Este proyecto está en español.
- Se permiten y se deben conservar acentos, eñes y signos correctos.
- No reemplazar texto visible por ASCII si la palabra en español lleva tilde.
- Revisar siempre títulos, labels, placeholders, botones, diálogos, toasts, textos vacíos y `alt` de imágenes.
- Mantener la marca escrita como `El Halcón` cuando corresponda.

## Marca y diseño

- Color primario del tema: `#d8572a`
- Color secundario de marca: `#072ac8`
- Logo principal del sidebar: `public/eh.png`
- Tipografía global: `Google Sans`
- Fuentes cargadas desde:
  - `public/GoogleSans-VariableFont_GRAD,opsz,wght.ttf`
  - `public/GoogleSans-Italic-VariableFont_GRAD,opsz,wght.ttf`

## Tema y estilos

- La configuración global de PrimeNG está en `src/app/app.config.ts`.
- El preset actual deriva de Aura y redefine el `primary` con `palette('#d8572a')`.
- La app usa `provideZonelessChangeDetection()`.
- Los estilos globales están en `src/styles.scss`.
- `--app-font-family` y `--p-font-family` ya están alineadas para que body y PrimeNG usen Google Sans.

## Estructura principal

- Rutas: `src/app/app.routes.ts`
- Layout autenticado: `src/app/shared/layout/main-layout.component.ts`
- Login: `src/app/features/auth/login/login.component.ts`
- Pantallas CRUD:
  - `src/app/features/productos/productos.component.ts`
  - `src/app/features/marcas/marcas.component.ts`
  - `src/app/features/etiquetas/etiquetas.component.ts`
- Servicios base:
  - `src/app/core/services/auth.service.ts`
  - `src/app/core/services/producto.service.ts`
  - `src/app/core/services/marca.service.ts`
  - `src/app/core/services/etiqueta.service.ts`

## Layout actual

- El admin usa `MainLayoutComponent` con sidebar a la izquierda y contenido a la derecha.
- El sidebar debe mostrar el logo de la empresa y la navegación principal.
- El contenido debe ocupar todo el ancho restante del viewport.

## Convenciones de UI

- Usar PrimeNG para componentes de formulario, tablas, diálogos y botones.
- Usar PrimeFlex para layout, spacing y utilidades.
- Mantener consistencia visual con el color primario de marca.
- Evitar fondos decorativos no pedidos detrás del logo.
- Los botones primarios deben respetar el naranja de marca.
- En estado async de pantalla, preferir `signal()` para listas, `loading`, `saving`, visibilidad de diálogos y cualquier estado que cambie por `HttpClient` o suscripciones.
- No confiar en mutaciones simples de propiedades para refrescar la UI si vienen de callbacks async.

## Comandos útiles

- Instalar dependencias: `npm install`
- Desarrollo: `npm start`
- Build de producción: `npm run build`
- Build en watch: `npm run watch`

## Validación antes de cerrar cambios

- Ejecutar `npm run build`.
- Verificar que no se rompa el layout en desktop.
- Si se editaron textos visibles, revisar tildes y ortografía.
- Si se tocaron branding o estilos globales, validar sidebar, header, botones y diálogos.

## Notas de trabajo

- Si aparece texto mal codificado, corregirlo a UTF-8 visible correcto.
- Si hay dudas entre una variante con o sin tilde, preferir la forma correcta en español.
- No asumir que “porque compila” el texto está bien: revisar la UI también.
