// components.js — Biblioteca de componentes.
// Regla del proyecto: solo información general y comprobada de electrónica básica.
// Los valores numéricos son aproximados y típicos; el dato exacto de una pieza concreta
// siempre está en su hoja de datos (datasheet).
//
// "letra" = designador que suele aparecer impreso en la placa junto al componente (R12, C5, D3…).
// "etapa" = en qué etapa del plan de aprendizaje conviene estudiarlo.

export const COMPONENTES = [
  {
    id: 'resistencia', nombre: 'Resistencia', letra: 'R', etapa: 2, riesgo: 'verde',
    queHace: 'Limita el paso de la corriente. Se usa para fijar corrientes, dividir voltajes y proteger otros componentes. Su valor se mide en ohmios (Ω).',
    identificar: [
      'Con patas: cuerpo cilíndrico con bandas de colores que indican el valor (usa la calculadora de colores de abajo).',
      'SMD (de montaje superficial): rectángulo pequeño, casi siempre negro, a veces con un código numérico impreso (ej. 103).',
      'En la placa suele llevar la letra R seguida de un número.'
    ],
    probar: [
      'Multímetro en modo resistencia (Ω).',
      'Lo fiable es medirla fuera del circuito. Medida en la placa, otros componentes conectados en paralelo pueden hacer que marque MENOS de su valor real.',
      'Si marca OL (fuera de rango) en todas las escalas, está abierta (cortada).',
      'Siempre con el equipo apagado y sin batería ni alimentación.'
    ],
    fallas: [
      'Abierta: deja de conducir. A veces se ve quemada, agrietada o ennegrecida.',
      'Valor desviado: con el tiempo o por sobrecalentamiento su valor puede subir.'
    ],
    cuidado: 'Una resistencia quemada suele ser consecuencia de otra falla (por ejemplo un cortocircuito más adelante). Busca la causa antes de reemplazarla.'
  },
  {
    id: 'ceramico', nombre: 'Condensador cerámico (MLCC)', letra: 'C', etapa: 2, riesgo: 'verde',
    queHace: 'Almacena una pequeña carga eléctrica. En los celulares hay cientos: filtran ruido y estabilizan las líneas de alimentación de los chips. Su valor se mide en faradios (normalmente nF o µF).',
    identificar: [
      'SMD: rectángulo pequeño, normalmente beige, marrón o gris, SIN código impreso.',
      'Con patas: forma de lenteja o gota, a veces con un código de 3 cifras (ej. 104 = 100 nF).',
      'Letra C en la placa.'
    ],
    probar: [
      'Modo continuidad o resistencia: un condensador sano NO debe mostrar cortocircuito (0 Ω o pitido continuo).',
      'Su capacidad solo se mide bien fuera del circuito, con un multímetro que tenga modo capacidad. Muchos multímetros no miden bien valores muy pequeños (pF).'
    ],
    fallas: [
      'Cortocircuito interno: es una falla frecuente en placas de celular y puede impedir que el equipo encienda.',
      'Fisuras por golpes o por flexión de la placa.'
    ],
    cuidado: 'Encontrar cuál de cientos de condensadores está en corto requiere técnicas de diagnóstico de placa (etapa 5). No lo intentes al azar.'
  },
  {
    id: 'electrolitico', nombre: 'Condensador electrolítico', letra: 'C', etapa: 2, riesgo: 'amarillo',
    queHace: 'Condensador de mayor capacidad (µF). Se usa para filtrar y estabilizar voltajes, sobre todo en fuentes de alimentación y equipos de audio.',
    identificar: [
      'Cilindro con la capacidad (µF) y el voltaje máximo (V) impresos.',
      'TIENE POLARIDAD: una franja en el cuerpo marca la pata negativa (−). Al reemplazarlo debe ir en la misma orientación.'
    ],
    probar: [
      'Inspección visual: tapa abombada, fuga de líquido o base levantada indican que está dañado.',
      'Modo capacidad del multímetro, fuera del circuito y después de descargarlo.',
      'Un condensador puede tener su capacidad correcta y aun así estar degradado (ESR alta). Eso se mide con un medidor de ESR, que no necesitas todavía.'
    ],
    fallas: ['Hinchado o con fuga.', 'Pérdida de capacidad o ESR alta: el equipo hace ruido, reinicia o no arranca.'],
    cuidado: '🔴 Los electrolíticos grandes de fuentes conectadas a 220 V, televisores y microondas pueden guardar una carga peligrosa aunque el equipo esté desenchufado. No los toques en esta etapa.'
  },
  {
    id: 'diodo', nombre: 'Diodo', letra: 'D', etapa: 2, riesgo: 'verde',
    queHace: 'Deja pasar la corriente en un solo sentido, como una válvula. Se usa para rectificar, proteger contra polaridad invertida y bloquear retornos de corriente.',
    identificar: [
      'Una franja en el cuerpo marca el cátodo (−).',
      'Letra D en la placa. En SMD suele ser un rectángulo negro con una franja.'
    ],
    probar: [
      'Usa el modo diodo del multímetro (símbolo de flecha con raya).',
      'Punta roja en el ánodo y negra en el cátodo: un diodo de silicio sano marca aproximadamente 0,5–0,7 V. Un diodo Schottky marca menos, aproximadamente 0,15–0,45 V.',
      'Al invertir las puntas debe marcar OL (no conduce).',
      'Marca cerca de 0 en ambos sentidos: está en corto. Marca OL en ambos sentidos: está abierto.'
    ],
    fallas: ['En corto.', 'Abierto.'],
    cuidado: 'Medido en la placa, el resultado puede alterarse por otros componentes conectados. Si dudas, compáralo con un equipo igual que funcione.'
  },
  {
    id: 'led', nombre: 'LED', letra: 'D / LED', etapa: 1, riesgo: 'verde',
    queHace: 'Diodo que emite luz. Se usa como indicador y en iluminación (por ejemplo, la retroiluminación de pantallas).',
    identificar: [
      'Con patas: la pata larga es el ánodo (+); el lado plano del borde indica el cátodo (−).',
      'SMD: pequeño, a veces transparente o amarillo, con una marca de polaridad.'
    ],
    probar: [
      'Modo diodo: el voltaje directo depende del color, aproximadamente entre 1,6 V (rojo) y 3,3 V (azul o blanco).',
      'Con algunos multímetros el LED se enciende débilmente al medirlo. Con otros no, porque su voltaje de prueba no alcanza para los azules o blancos: eso no significa que esté dañado.'
    ],
    fallas: ['Abierto: no enciende.', 'Degradado: brilla menos o cambia de tono.'],
    cuidado: 'Un LED conectado directamente a una pila sin resistencia limitadora se daña. Siempre lleva una resistencia en serie.'
  },
  {
    id: 'zener', nombre: 'Diodo Zener', letra: 'D / ZD', etapa: 3, riesgo: 'verde',
    queHace: 'Diodo diseñado para conducir en sentido inverso a partir de un voltaje fijo. Se usa para limitar o regular voltajes y proteger circuitos.',
    identificar: ['Parecido a un diodo normal. Su voltaje de trabajo viene indicado en el código o en la hoja de datos.'],
    probar: [
      'En modo diodo y en sentido directo se comporta como un diodo normal.',
      'Comprobar su voltaje Zener requiere una fuente con una resistencia en serie. Lo veremos en etapas posteriores.'
    ],
    fallas: ['En corto: es frecuente cuando protegió el circuito de una sobretensión.'],
    cuidado: 'Si un Zener de protección está en corto, investiga qué sobretensión lo dañó.'
  },
  {
    id: 'bjt', nombre: 'Transistor bipolar (BJT)', letra: 'Q', etapa: 3, riesgo: 'verde',
    queHace: 'Funciona como un interruptor o amplificador controlado por corriente. Tiene tres terminales: base (B), colector (C) y emisor (E). Hay dos tipos: NPN y PNP.',
    identificar: [
      'SMD: el encapsulado más común tiene 3 patas (SOT-23) y un código corto impreso.',
      'Ese código NO es el modelo completo: hay que buscarlo en tablas de códigos SMD o en la hoja de datos. No supongas cuál es.'
    ],
    probar: [
      'En modo diodo, base-emisor y base-colector se comportan como dos diodos.',
      'Para saber qué pata es cuál necesitas la hoja de datos del modelo exacto.'
    ],
    fallas: ['En corto entre colector y emisor.', 'Abierto.'],
    cuidado: 'No confíes en una medición en placa sin conocer el circuito: puede inducirte a error.'
  },
  {
    id: 'mosfet', nombre: 'Transistor MOSFET', letra: 'Q', etapa: 4, riesgo: 'verde',
    queHace: 'Funciona como un interruptor controlado por voltaje. Tiene tres terminales: compuerta (G), drenador (D) y fuente (S). En los celulares se usa mucho para encender y apagar alimentaciones.',
    identificar: [
      'SMD de 3 o más patas, con un código impreso.',
      'Igual que en los BJT, el código impreso necesita consultarse en tablas o en la hoja de datos.'
    ],
    probar: [
      'Muchos MOSFET tienen un "diodo interno" entre fuente y drenador, que se ve en modo diodo.',
      'Una prueba completa requiere sacarlo del circuito y conocer su hoja de datos.'
    ],
    fallas: ['En corto entre drenador y fuente: puede causar consumo alto o calentamiento.'],
    cuidado: 'La compuerta es muy sensible a la electricidad estática: usa pulsera antiestática.'
  },
  {
    id: 'fusible', nombre: 'Fusible', letra: 'F', etapa: 1, riesgo: 'verde',
    queHace: 'Protege el circuito: se corta (se "quema") si pasa demasiada corriente, para evitar daños mayores o un incendio.',
    identificar: [
      'Con patas: tubito de vidrio o cerámica con un hilo interno.',
      'SMD: rectángulo pequeño, a veces blanco o negro, con la letra F en la placa.'
    ],
    probar: ['Modo continuidad: un fusible sano pita (casi 0 Ω). Si marca OL, está abierto (quemado).'],
    fallas: ['Abierto.'],
    cuidado: 'Un fusible quemado casi siempre indica OTRA falla, como un cortocircuito. Nunca lo reemplaces por uno de más corriente ni lo puentees con un cable.'
  },
  {
    id: 'bobina', nombre: 'Bobina / inductor', letra: 'L', etapa: 3, riesgo: 'verde',
    queHace: 'Almacena energía en un campo magnético. Se usa en filtros y en los circuitos que convierten un voltaje en otro (convertidores DC-DC).',
    identificar: [
      'Con forma de bobina visible, o un bloque SMD negro o gris, a menudo más grande que los componentes vecinos.',
      'Letra L en la placa.'
    ],
    probar: ['Modo continuidad o resistencia: una bobina sana suele marcar muy pocos ohmios. Si marca OL, está abierta.'],
    fallas: ['Abierta.', 'Agrietada por golpes.'],
    cuidado: 'Una bobina rota en un celular puede dejar sin alimentación a una parte del circuito.'
  },
  {
    id: 'ic', nombre: 'Circuito integrado (chip)', letra: 'U / IC', etapa: 5, riesgo: 'verde',
    queHace: 'Contiene un circuito completo dentro de un encapsulado: procesadores, memorias, controladores de carga, gestores de energía (PMIC), amplificadores…',
    identificar: [
      'Un punto o una muesca marca la pata 1.',
      'El código impreso permite buscar su hoja de datos. Letra U en la placa.'
    ],
    probar: [
      'No se "prueba" con el multímetro de forma directa: se comprueba midiendo sus alimentaciones y señales, según su hoja de datos o el esquemático.',
      'Es diagnóstico avanzado (etapa 5 o superior).'
    ],
    fallas: ['Daño interno.', 'Soldaduras agrietadas (sobre todo en chips BGA de celulares).'],
    cuidado: 'Culpar a un chip sin mediciones es un error común y caro. Primero descarta las causas simples.'
  },
  {
    id: 'conector', nombre: 'Conectores y flex', letra: 'J / CN', etapa: 4, riesgo: 'verde',
    queHace: 'Unen partes del equipo: batería, pantalla, puerto de carga, cámaras. Los flex son cables planos flexibles con pistas impresas.',
    identificar: ['Conectores tipo "botón a presión" en celulares, puertos USB, y conectores con traba en otros equipos.'],
    probar: [
      'Inspección con lupa: suciedad, óxido, pines doblados o flex rasgados.',
      'Continuidad de pista a pista, cuando conoces el esquema.'
    ],
    fallas: ['Suciedad u óxido.', 'Pines doblados.', 'Flex cortado o doblado en exceso.'],
    cuidado: 'Desconecta SIEMPRE la batería antes de soltar o conectar cualquier flex de un celular.'
  },
  {
    id: 'bateria', nombre: 'Batería de litio (Li-ion / Li-Po)', letra: 'BAT', etapa: 4, riesgo: 'amarillo',
    queHace: 'Almacena la energía del equipo. Una celda de litio típica tiene un voltaje nominal de aproximadamente 3,6–3,85 V, y se carga hasta aproximadamente 4,2–4,45 V según el modelo (consulta la especificación).',
    identificar: ['Bolsa plateada o con etiqueta, con voltaje y capacidad (mAh o Wh) impresos.'],
    probar: [
      'Voltaje con el multímetro en el conector, sin hacer contacto entre los polos.',
      'La salud real (capacidad frente a la original y número de ciclos) se ve mejor en el diagnóstico del propio teléfono, como hicimos con ADB en el S20 FE.'
    ],
    fallas: ['Degradada: dura poco o el equipo se apaga con el porcentaje alto.', 'Hinchada.'],
    cuidado: '🔴 Si está hinchada, golpeada, perforada o caliente: no la cargues, no la perfores y no la dobles. Puede incendiarse. Apártala sobre una superficie no inflamable y llévala a un punto de reciclaje.'
  }
]

// Código de colores de resistencias.
export const COLORES = [
  { id: 'negro', nombre: 'Negro', hex: '#111', digito: 0, mult: 1 },
  { id: 'marron', nombre: 'Marrón', hex: '#7b3f00', digito: 1, mult: 10, tol: 1 },
  { id: 'rojo', nombre: 'Rojo', hex: '#d32f2f', digito: 2, mult: 100, tol: 2 },
  { id: 'naranja', nombre: 'Naranja', hex: '#f57c00', digito: 3, mult: 1e3 },
  { id: 'amarillo', nombre: 'Amarillo', hex: '#fbc02d', digito: 4, mult: 1e4 },
  { id: 'verde', nombre: 'Verde', hex: '#388e3c', digito: 5, mult: 1e5, tol: 0.5 },
  { id: 'azul', nombre: 'Azul', hex: '#1976d2', digito: 6, mult: 1e6, tol: 0.25 },
  { id: 'violeta', nombre: 'Violeta', hex: '#7b1fa2', digito: 7, mult: 1e7, tol: 0.1 },
  { id: 'gris', nombre: 'Gris', hex: '#757575', digito: 8, mult: 1e8, tol: 0.05 },
  { id: 'blanco', nombre: 'Blanco', hex: '#eee', digito: 9, mult: 1e9 },
  { id: 'dorado', nombre: 'Dorado', hex: '#c9a227', mult: 0.1, tol: 5 },
  { id: 'plateado', nombre: 'Plateado', hex: '#bdbdbd', mult: 0.01, tol: 10 }
]

// Formatea ohmios: 4700 → "4,7 kΩ"
export function formatearOhm(v) {
  if (v == null || Number.isNaN(v)) return '—'
  const f = (n) => Number(n.toPrecision(3)).toLocaleString('es-CL')
  if (v >= 1e9) return `${f(v / 1e9)} GΩ`
  if (v >= 1e6) return `${f(v / 1e6)} MΩ`
  if (v >= 1e3) return `${f(v / 1e3)} kΩ`
  return `${f(v)} Ω`
}

// Decodifica códigos SMD de resistencias de 3 o 4 cifras (ej. 103, 4R7, 1002).
// Devuelve null si el código no sigue ese formato (por ejemplo, los códigos EIA-96 como "01C").
export function decodificarSMD(codigo) {
  const c = codigo.trim().toUpperCase()
  if (/^\d*R\d*$/.test(c) && c.length >= 2) return Number(c.replace('R', '.'))
  if (/^\d{3}$/.test(c)) return Number(c.slice(0, 2)) * 10 ** Number(c[2])
  if (/^\d{4}$/.test(c)) return Number(c.slice(0, 3)) * 10 ** Number(c[3])
  return null
}
