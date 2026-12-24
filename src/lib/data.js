// Colección. `code` es el emblema de cada pieza (ver materials.js);
// `stock`, cuántas se pueden comprar a la vez.
// Las fotos son de la obra de Hubert Duprat: pedir permiso antes de publicar.

export const collection = [
  {
    id: 'aurum-i',
    code: 'ooqooopoqo',
    name: 'Aurum I',
    type: 'Anillo larvario',
    materials: ['Oro 24k', 'Ópalo en bruto'],
    price: 2890,
    edition: 'Pieza única',
    stock: 1,
    about: 'Casi todo oro, con dos golpes de ópalo. El estuche va montado sobre un aro abierto, que se ajusta al dedo.',
    image:
      'https://www.ignant.com/wp-content/uploads/2018/06/ignant-art-hubert-duprat-trichopteres-2-1440x1000.jpg',
  },
  {
    id: 'rivus',
    code: 'ssstsstttp',
    name: 'Rivus',
    type: 'Colgante',
    materials: ['Plata de ley', 'Turquesa fluvial'],
    price: 1740,
    edition: 'Edición de 6',
    stock: 6,
    about: 'Empieza en plata y se vuelve turquesa hacia la boca. Cuelga de la cola, como la larva lo llevaba en el río.',
    image:
      'https://www.ignant.com/wp-content/uploads/2018/06/ignant-art-hubert-duprat-trichopteres-3-1440x924.jpg',
  },
  {
    id: 'nymph',
    code: 'ooototoooo',
    name: 'Nymph',
    type: 'Pendientes',
    materials: ['Oro rosa', 'Diamante crudo'],
    price: 3450,
    edition: 'Pieza única',
    stock: 1,
    about: 'Dos estuches de la misma larva, tejidos uno detrás de otro. Se parecen, pero no son iguales.',
    image:
      'https://www.thisiscolossal.com/wp-content/uploads/2014/07/drupat-9.jpg',
  },
  {
    id: 'sediment',
    code: 'oooooppqop',
    name: 'Sediment',
    type: 'Brazalete',
    materials: ['Oro 18k', 'Perla', 'Ópalo'],
    price: 4120,
    edition: 'Pieza única',
    stock: 1,
    about: 'Un tramo largo de oro que termina en perlas. Es el estuche más pesado de los seis.',
    image: '/assets/sediment.jpg',
  },
  {
    id: 'caddis-crown',
    code: 'soospposoo',
    name: 'Caddis Crown',
    type: 'Gargantilla',
    materials: ['Plata', 'Oro', 'Perla barroca'],
    price: 6890,
    edition: 'Pieza única',
    stock: 1,
    about: 'Plata, oro y perla barroca, sin un orden que sepamos explicar. Se lleva pegada al cuello.',
    image:
      'https://www.thisiscolossal.com/wp-content/uploads/2014/07/caddis-gif-2.gif',
  },
  {
    id: 'larva-noir',
    code: 'zooooootzt',
    name: 'Larva Noir',
    type: 'Anillo larvario',
    materials: ['Oro negro', 'Zafiro'],
    price: 5260,
    edition: 'Edición de 3',
    stock: 3,
    about: 'La más oscura de la colección. El estuche se cierra sobre el dedo, con la boca hacia fuera.',
    image:
      'https://www.thisiscolossal.com/wp-content/uploads/2014/07/drupat-8.jpg',
  },
]

export const process = [
  {
    n: '1',
    image: '/assets/proceso-1.jpg',
    focus: '38% 60%',
    title: 'Oro en vez de arena',
    body: 'Sacamos a la larva de su estuche de arena y ramas. En el agua le dejamos láminas de oro, perlas y piedras.',
  },
  {
    n: '2',
    image: '/assets/proceso-2.jpg',
    video: '/assets/proceso-2.mp4',
    focus: '60% 40%',
    title: 'La larva construye',
    body: 'Elige un trozo, lo gira con las patas y lo pega con su propia seda. Luego va a por otro.',
  },
  {
    n: '3',
    image: '/assets/sediment.jpg',
    focus: '30% 50%',
    title: 'El adulto se va',
    body: 'Cuando le salen alas, sube a la superficie y deja el estuche atrás. Hasta entonces no lo tocamos.',
  },
  {
    n: '4',
    image: '/assets/proceso-4.jpg',
    focus: '50% 22%',
    title: 'La joya se queda',
    body: 'Montamos el estuche tal como lo dejó, sin pulirlo ni recolocar nada. Te lo llevas con la historia de quien lo hizo.',
  },
]
