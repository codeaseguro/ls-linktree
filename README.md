# Links en modo terminal

Una página de links personal (tipo Linktree) con estética de terminal: animación de arranque, un prompt donde se pueden escribir comandos (`help`, `ls`, `open github`, `whoami`…) e historial con las flechas.

Ejemplo en vivo: <https://links.codeaseguro.dev>

- **Sin dependencias, sin build, sin CDNs.** Son tres archivos: `index.html`, `styles.css` y `terminal.js`.
- **Segura por defecto.** CSP estricta, nada de `innerHTML`, sin scripts inline ni recursos externos.
- **Funciona sin JavaScript.** Los links se muestran igual; el prompt aparece solo si el JS carga.
- **Accesible.** Respeta `prefers-reduced-motion`, se puede navegar con teclado y la salida de los comandos se anuncia a lectores de pantalla.

## Probar en local

```sh
python3 -m http.server 8000
# abre http://localhost:8000
```

(Abrir `index.html` con doble clic también funciona, pero las fuentes pueden no cargar por la política de `file://`).

## Hacerla tuya

Todo lo que tienes que cambiar está en `index.html` y `assets/`. No hace falta tocar el JavaScript.

- [ ] **`<title>`, `description`, `og:title` y `og:description`** con tu nombre y tu descripción.
- [ ] **`og:url` y `og:image`** con la URL de tu sitio. Tienen que ser URLs absolutas (`https://…`).
- [ ] **Barra de título** (`codeaseguro@web: ~`) y el bloque `.identity` (nombre y tagline).
- [ ] **`<template id="whoami">`**: tu presentación. `data-help` es el texto que aparece al lado de `whoami` en `help`.
- [ ] **Links** dentro de `<ul id="links">` (ver abajo).
- [ ] **Imágenes**: reemplaza `assets/logo-codea-seguro.png` (y actualiza el `src`/`alt` en el HTML), `assets/og-image.png` (1200×630) y `assets/favicon.svg`.
- [ ] **Colores**: las variables de `:root` al principio de `styles.css`.
- [ ] **`theme-color`** en el `<head>`, para que coincida con tu `--background`.

> El logo, la imagen OG y el nombre "Codea Seguro" no están incluidos en la licencia del código. Reemplázalos antes de publicar tu versión.

### Agregar un link

Copia una línea de la lista y cambia:

```html
<li data-boot><a href="https://linkedin.com/in/tu-usuario" data-cmd="linkedin" target="_blank" rel="noopener noreferrer"><span class="chevron" aria-hidden="true">&gt;</span><span class="link-name">linkedin</span><span class="link-host">linkedin.com</span><span class="arrow" aria-hidden="true">-&gt;</span></a></li>
```

- `href`: siempre `https://`.
- `data-cmd`: lo que se escribe en el prompt (`linkedin` u `open linkedin`). Usa una sola palabra, sin espacios. No uses `help`, `ls`, `open`, `whoami`, `clear` ni `sudo` porque ya son comandos (si lo haces, verás un aviso en la consola).
- Deja `target="_blank"` y `rel="noopener noreferrer"` como están.

### Agregar un comando

Los comandos están en el `Map` `commands` de `terminal.js`. Cada uno es una función que recibe los argumentos y devuelve una lista de nodos para mostrar:

```js
['fecha', () => [el('p', 'muted', new Date().toLocaleDateString('es'))]],
```

Usa siempre `el()` / `textContent` para crear contenido. **No uses `innerHTML`** con nada que venga del usuario.

## Publicar

### Cloudflare Pages (recomendado)

```sh
npx wrangler pages deploy . --project-name tu-proyecto
```

O conecta el repo desde el dashboard: sin comando de build, y `/` como directorio de salida. El archivo `_headers` se aplica automáticamente. Netlify también lo soporta.

### GitHub Pages

Funciona, pero **GitHub Pages ignora `_headers`**. Se mantiene la CSP del `<meta>` en `index.html`, pero pierdes HSTS, `frame-ancestors` (protección contra clickjacking), `nosniff`, `Permissions-Policy` y COOP.

## Seguridad

Los headers de seguridad están en `_headers`, y la CSP está repetida en un `<meta>` de `index.html` para hosts que no soportan `_headers`.

- **La CSP solo permite recursos del propio dominio.** Si agregas una imagen, fuente o script de otro sitio, el navegador lo va a bloquear. Descárgalo a `assets/`. Si de verdad necesitas un origen externo, agrégalo explícitamente en **ambos** lugares (el `<meta>` y `_headers`) en la directiva que corresponda; no uses `*` ni `'unsafe-inline'`.
- **HSTS usa `includeSubDomains`.** Si tu dominio tiene subdominios sin HTTPS, quítalo o esos subdominios van a dejar de funcionar en los navegadores que ya visitaron tu página.
- Antes de subir tu fork, revisa que `.wrangler/` no esté en el repo (está en `.gitignore`), porque guarda datos de tu cuenta de Cloudflare.

## Licencia

El código está bajo licencia [MIT](LICENSE). Las fuentes (JetBrains Mono y Bebas Neue) están bajo [SIL OFL 1.1](assets/fonts/OFL.txt). El logo, la imagen OG y la marca "Codea Seguro" no están incluidos en la licencia.
