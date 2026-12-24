/* Los materiales de la casa. Un estuche se escribe como una cadena de
   diez letras, de la cola a la boca, en el orden en que la larva los tejió:
   «oopptoojjo». `look`: [metalness, roughness]. */
export const MATERIALS = {
  o: { name: 'Oro', tones: ['#e8b437', '#f6cf68', '#d29a22'], look: [0.85, 0.26], ink: 'green' },
  p: { name: 'Perla', tones: ['#fff8ee', '#f3e4dc', '#e4e4ec'], look: [0.05, 0.16], ink: 'green', round: true },
  t: { name: 'Turquesa', tones: ['#3fbdb2', '#22a39c', '#6fd0c4'], look: [0, 0.38], ink: 'green', round: true },
  g: { name: 'Granate', tones: ['#8e1023', '#b0182f', '#6d0a1a'], look: [0.1, 0.12], ink: 'cream' },
  j: { name: 'Jade', tones: ['#2f7d5b', '#1c6145', '#5fa080'], look: [0, 0.2], ink: 'cream' },
  // solo en piezas de la colección
  s: { name: 'Plata', tones: ['#c9ced2', '#e4e8ea', '#a9b0b5'], look: [0.85, 0.24] },
  z: { name: 'Zafiro', tones: ['#1c2f7a', '#2a45a8', '#131f55'], look: [0.1, 0.12] },
  q: { name: 'Ópalo', tones: ['#d8c4f0', '#b9e3dc', '#f4c9d8'], look: [0, 0.2], round: true },
}

export const OFFER = ['o', 'p', 't', 'g', 'j'] // lo que se le puede dar
export const SIZE = 10 // puñados que caben en un estuche
export const ORDERS = OFFER.length ** SIZE

export const isPiece = (code) => new RegExp(`^[${Object.keys(MATERIALS).join('')}]{${SIZE}}$`).test(code ?? '')

// «oro, perla y jade», por orden de aparición
export function describe(code) {
  const names = [...new Set(code)].map((l) => MATERIALS[l].name.toLowerCase())
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} y ${names.at(-1)}` : names[0]
}
