# AURELIA — Joyería viva tejida por tricópteros

Experiencia web inmersiva (estilo *Awwwards Site of the Month*) para una marca de
joyería orgánica: larvas de tricóptero que construyen sus estuches con el oro, la
plata y las piedras preciosas que se les ofrecen. Inspirado en el trabajo real del
artista **Hubert Duprat**.

---

## Vista general

![Vista general de la página](docs/overview.gif)

---

## Componentes visuales

### Loader
Contador animado con cortinas que se retiran al iniciar.

![Loader animado](docs/loader.gif)

---

### Hero 3D interactivo
Estuche cónico con ~320 fragmentos distribuidos en hélice: oro y plata metálicos,
perlas y gemas con refracción real (`MeshTransmissionMaterial`). Rota solo, "respira"
y reacciona al puntero con parallax. Glow via *Bloom*.

![Hero 3D con estuche larvario](docs/hero-3d.gif)

---

### Manifiesto
Revelado de texto palabra a palabra ligado al scroll.

![Revelado de texto en el Manifiesto](docs/manifesto-scroll.gif)

---

### El proceso — scroll horizontal anclado
4 pasos en scroll horizontal *pinned* (vertical en móvil).

![Scroll horizontal del proceso](docs/process-horizontal.gif)

---

### Marquee
Banda infinita cuya velocidad y dirección reaccionan a la velocidad del scroll.

![Marquee reactivo al scroll](docs/marquee.gif)

---

### Colección
Grid editorial con tilt 3D al hover e imágenes reales de joyería.

![Grid colección con hover 3D](docs/collection-hover.gif)

---

### Cursor personalizado
Cursor magnético con grano de película.

![Cursor magnético](docs/cursor.gif)

---

## Stack

- **React 18 + Vite** — base de la SPA.
- **Three.js + @react-three/fiber + drei** — escena 3D del estuche larvario.
- **@react-three/postprocessing** — *Bloom*, *Vignette* y *SMAA* para el brillo del oro.
- **GSAP + ScrollTrigger** — animaciones, revelados de texto y scroll horizontal anclado.
- **Lenis** — scroll suave sincronizado con GSAP.

## Cómo arrancar

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # build de producción en /dist
npm run preview  # sirve el build
```

## Estructura

```
src/
├─ App.jsx                 # orquesta loader + secciones + scroll suave
├─ hooks/useSmoothScroll.js# Lenis ↔ GSAP ticker
├─ three/
│  ├─ CaddisScene.jsx      # Canvas, luces, entorno, postprocesado
│  └─ CaddisCase.jsx       # estuche procedural (oro/plata/perla/gema en hélice)
├─ components/             # Loader, Cursor, Nav, Hero, Manifesto,
│  └─ ...                  # Process, Marquee, Collection, Footer (+ .css)
└─ lib/data.js             # catálogo de la tienda (imágenes Unsplash)
```

## Notas

- Las imágenes del catálogo provienen de Unsplash (uso libre) y simulan el producto.
- `puppeteer-core` está en `devDependencies` solo para verificación visual; puede eliminarse.
