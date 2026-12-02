// catalogs.js — listas fijas de opciones que usan los formularios.

export const TIPOS_EQUIPO = [
  'Celular', 'Tablet', 'TV Box', 'Cargador / fuente USB', 'Radio / parlante',
  'Control remoto', 'Juguete electrónico', 'Placa suelta', 'Otro'
]

export const ESTADOS_EQUIPO = [
  { id: 'funciona', label: 'Funciona' },
  { id: 'falla', label: 'Con falla' },
  { id: 'no_enciende', label: 'No enciende' },
  { id: 'practica', label: 'Solo para práctica / donante' },
  { id: 'reparado', label: 'Reparado' }
]

export const DIFICULTAD = [
  { id: 1, label: '1 · Muy fácil' },
  { id: 2, label: '2 · Fácil' },
  { id: 3, label: '3 · Media' },
  { id: 4, label: '4 · Difícil' },
  { id: 5, label: '5 · Muy difícil' }
]

export const RESULTADOS = [
  { id: '', label: 'Sin resultado aún' },
  { id: 'reparado', label: 'Reparado' },
  { id: 'parcial', label: 'Reparado en parte' },
  { id: 'no_reparado', label: 'No reparado' }
]

// Modos de medición del multímetro y su unidad habitual.
export const MODOS_MEDICION = [
  { id: 'voltaje_dc', label: 'Voltaje DC', unidad: 'V' },
  { id: 'corriente_dc', label: 'Corriente DC', unidad: 'A' },
  { id: 'resistencia', label: 'Resistencia', unidad: 'Ω' },
  { id: 'continuidad', label: 'Continuidad', unidad: '' },
  { id: 'diodo', label: 'Prueba de diodo', unidad: 'V' },
  { id: 'capacidad', label: 'Capacidad', unidad: 'µF' },
  { id: 'otro', label: 'Otro', unidad: '' }
]

export const ESTADOS_HERRAMIENTA = [
  { id: 'tengo', label: 'Tengo' },
  { id: 'necesito', label: 'Necesito' },
  { id: 'mas_adelante', label: 'Más adelante' }
]

// Lista inicial según el plan de aprendizaje (etapa = cuándo hace falta).
export const HERRAMIENTAS_INICIALES = [
  { nombre: 'Multímetro digital (continuidad, CAT II o superior)', categoria: 'Medición', etapa: 0, estado: 'necesito' },
  { nombre: 'Destornilladores de precisión (Phillips, Torx, pentalobe)', categoria: 'Desarme', etapa: 0, estado: 'necesito' },
  { nombre: 'Púas plásticas, ventosa y tarjetas de apertura', categoria: 'Desarme', etapa: 0, estado: 'necesito' },
  { nombre: 'Pinzas antiestáticas (rectas y curvas)', categoria: 'Manipulación', etapa: 0, estado: 'necesito' },
  { nombre: 'Pulsera y alfombrilla antiestáticas', categoria: 'Seguridad', etapa: 0, estado: 'necesito' },
  { nombre: 'Medidor USB (USB tester)', categoria: 'Medición', etapa: 1, estado: 'necesito' },
  { nombre: 'Alcohol isopropílico 99 % y cepillo suave', categoria: 'Limpieza', etapa: 1, estado: 'necesito' },
  { nombre: 'Lupa con luz', categoria: 'Visión', etapa: 0, estado: 'necesito' },
  { nombre: 'Gafas de protección', categoria: 'Seguridad', etapa: 0, estado: 'necesito' },
  { nombre: 'Cautín con control de temperatura', categoria: 'Soldadura', etapa: 3, estado: 'mas_adelante' },
  { nombre: 'Estaño, flux y malla desoldadora', categoria: 'Soldadura', etapa: 3, estado: 'mas_adelante' },
  { nombre: 'Kit de práctica de soldadura', categoria: 'Soldadura', etapa: 3, estado: 'mas_adelante' },
  { nombre: 'Extractor de humo o buena ventilación', categoria: 'Seguridad', etapa: 3, estado: 'mas_adelante' },
  { nombre: 'Fuente de laboratorio con límite de corriente', categoria: 'Medición', etapa: 5, estado: 'mas_adelante' },
  { nombre: 'Estación de aire caliente', categoria: 'Soldadura', etapa: 6, estado: 'mas_adelante' },
  { nombre: 'Microscopio', categoria: 'Visión', etapa: 6, estado: 'mas_adelante' }
]

export const labelDe = (lista, id) => lista.find((x) => x.id === id)?.label ?? ''
