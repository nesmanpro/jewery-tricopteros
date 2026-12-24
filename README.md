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

### Hero 3D interactivo
Larva de tricóptero modelada por código (cuerpo segmentado, patas articuladas) dentro
de un estuche de miles de granos facetados de oro, piedra y turquesa. El estuche se teje
al cargar y se abre al paso del cursor. La larva es un dibujo a línea para que destaquen
las piedras: se ajusta con `LINE_WIDTH` y `LINE_COLOR` en `CaddisLarva.jsx`.

![Hero 3D con estuche larvario](docs/hero-3d.gif)

---

### Manifiesto
Revelado de texto palabra a palabra ligado al scroll.

![Revelado de texto en el Manifiesto](docs/manifesto-scroll.gif)

---

### El proceso — tarjetas apiladas
La sección queda fija y los cuatro pasos suben uno encima de otro con el scroll.

---

### Colección
Tienda: seis piezas. Al pulsar una se abre su ficha, y de ahí pasa al carrito y al pago.
El carrito (`lib/cart.js`) se guarda en `sessionStorage`. El pago (`Checkout.jsx`) es una
simulación: solo admite la tarjeta `4242 4242 4242 4242`, o `4000 0000 0000 0002` para ver
un rechazo, y no envía ni guarda lo que se escribe.

![Grid colección con hover 3D](docs/collection-hover.gif)

---

### Teje el tuyo
Taller: quien visita da diez puñados de material y la larva los teje en ese orden.
El resultado es un código de diez letras (`lib/materials.js`) que se dibuja como emblema,
se comparte con `?pieza=…` y se puede reservar. Cada joya de la tienda tiene el suyo.

---

## Stack

- **React 18 + Vite** — base de la SPA.
- **Three.js + @react-three/fiber + drei** — escena 3D del estuche larvario.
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
├─ App.jsx                 # secciones, taller y reserva
├─ hooks/useSmoothScroll.js# Lenis ↔ GSAP ticker
├─ three/
│  ├─ CaddisScene.jsx      # Canvas del hero (luces en Studio.jsx)
│  ├─ CaddisLarva.jsx      # larva y cámara
│  ├─ Grains.jsx           # granos: tejer, caer, apartarse
│  └─ larvaGeometry.js     # anatomía y reparto de granos (procedural)
├─ components/             # Nav, Hero, Manifesto, Workshop,
│  └─ ...                  # Process, Collection, Footer (+ .css)
└─ lib/data.js             # catálogo de la tienda (imágenes Unsplash)
```

## Notas

- Las imágenes del catálogo provienen de Unsplash (uso libre) y simulan el producto.
- `puppeteer-core` está en `devDependencies` solo para verificación visual; puede eliminarse.
