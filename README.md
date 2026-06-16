# AURELIA — Joyería viva tejida por tricópteros

Experiencia web inmersiva (estilo *Awwwards Site of the Month*) para una marca de
joyería orgánica: larvas de tricóptero que construyen sus estuches con el oro, la
plata y las piedras preciosas que se les ofrecen. Inspirado en el trabajo real del
artista **Hubert Duprat**.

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

## Detalles destacables

- **Hero 3D interactivo**: estuche cónico con ~320 fragmentos distribuidos en hélice;
  oro y plata metálicos, perlas y gemas con refracción real (`MeshTransmissionMaterial`).
  Rota solo, respira y reacciona al puntero (parallax). Glow vía *Bloom*.
- **Loader** con contador animado y cortinas que se retiran.
- **Manifiesto** con revelado de texto palabra a palabra ligado al scroll.
- **El proceso**: 4 pasos en scroll horizontal anclado (*pinned*), responsive a vertical en móvil.
- **Marquee** infinito cuya velocidad/dirección reacciona a la velocidad del scroll.
- **Colección**: grid editorial con tilt 3D al hover e imágenes reales de joyería.
- **Cursor** personalizado magnético, grano de película, respeto a `prefers-reduced-motion`.

## Notas

- Las imágenes del catálogo provienen de Unsplash (uso libre) y simulan el producto.
- `puppeteer-core` está en `devDependencies` solo para verificación visual; puede eliminarse.
