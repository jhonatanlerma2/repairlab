// Recordatorios de seguridad que rotan en la pantalla principal.
// Son reglas generales de taller; no dependen de ningún equipo concreto.
export const SAFETY_TIPS = [
  'Desconecta y descarga el equipo antes de tocar la placa. Nunca trabajes con algo enchufado a 220 V.',
  'Una batería hinchada, golpeada o caliente no se abre, no se perfora y no se carga. Apártala en un lugar seguro.',
  'Antes de medir, revisa en qué modo está el multímetro y en qué conectores van las puntas.',
  'Usa pulsera antiestática al manipular placas: la electricidad de tu cuerpo puede dañar un chip sin que lo notes.',
  'Al soldar, trabaja con ventilación y gafas. El humo del flux no se respira.',
  'Si no sabes qué es un componente o cuánto voltaje maneja, no lo toques todavía: investiga primero.',
  'Los condensadores grandes de fuentes y televisores pueden guardar carga peligrosa aunque el equipo esté apagado.'
]

// Niveles de riesgo usados en toda la app.
export const RISK = {
  verde: { label: 'Verde', emoji: '🟢', desc: 'Bajo voltaje (pilas, USB 5 V, hasta 12 V sin red eléctrica).' },
  amarillo: { label: 'Amarillo', emoji: '🟡', desc: 'Calor, soldadura o baterías de litio en buen estado. Requiere precaución.' },
  rojo: { label: 'Rojo', emoji: '🔴', desc: 'Red eléctrica, alto voltaje o baterías dañadas. No practicar todavía.' }
}
