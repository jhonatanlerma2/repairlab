// curriculum.js — Ruta de aprendizaje: etapas, lecciones (con preguntas) y prácticas.
//
// Reglas del contenido:
//  - Explicaciones de electrónica básica, verificables en cualquier libro de introducción.
//  - Valores numéricos aproximados y típicos.
//  - Las prácticas van de menor a mayor riesgo; en esta versión todas son 🟢 (bajo voltaje).
//
// Bloques de una lección: { t: 'p' | 'tip' | 'warn' | 'ej', x: texto }
//   p = párrafo · tip = consejo · warn = advertencia de seguridad · ej = ejemplo resuelto

export const ETAPAS = [
  {
    n: 0, titulo: 'Seguridad', meta: 'Trabajar sin lastimarte ni dañar los equipos.',
    lecciones: [
      {
        id: 'l0-riesgos', titulo: 'Riesgos eléctricos en el taller', minutos: 6,
        bloques: [
          { t: 'p', x: 'Lo que lastima a una persona es la corriente que atraviesa su cuerpo. Para que circule una corriente peligrosa por la piel hace falta un voltaje alto. Por eso un circuito de pilas o USB (1,5 a 12 V) se puede tocar sin riesgo, y la red eléctrica de una casa (220 V en Chile) puede matar.' },
          { t: 'p', x: 'Hay tres fuentes de peligro en reparación de electrónica: la red eléctrica (220 V), los condensadores grandes que guardan carga aunque el equipo esté desenchufado, y las baterías de litio dañadas, que pueden incendiarse.' },
          { t: 'warn', x: 'Regla de oro de esta etapa: solo trabajas con equipos de pilas, USB o hasta 12 V, desconectados de la red. Cargadores, fuentes, televisores y microondas por dentro son riesgo 🔴: no se abren.' },
          { t: 'p', x: 'Las baterías de litio (las de celulares) guardan mucha energía. Si se perforan, se doblan o se hinchan, pueden calentarse sin control y encenderse.' },
          { t: 'tip', x: 'Ante una batería hinchada: no se carga, no se presiona y no se perfora. Se deja sobre una superficie no inflamable y se lleva a reciclaje.' }
        ],
        quiz: [
          { q: '¿Qué es lo que realmente daña a una persona en un accidente eléctrico?', o: ['El voltaje por sí solo', 'La corriente que atraviesa el cuerpo', 'El color de los cables'], c: 1, e: 'El daño lo produce la corriente. El voltaje es lo que "empuja" esa corriente: por eso los voltajes altos son peligrosos.' },
          { q: 'Un cargador de celular no funciona. ¿Lo abres para revisarlo?', o: ['Sí, si está desenchufado', 'No: por dentro trabaja con 220 V y puede tener condensadores cargados', 'Sí, con guantes'], c: 1, e: 'Aunque esté desenchufado, sus condensadores pueden conservar carga peligrosa. En esta etapa, es riesgo rojo.' },
          { q: 'La batería de un celular está hinchada. ¿Qué haces?', o: ['La cargo para ver si se desinfla', 'La presiono para que vuelva a su forma', 'No la cargo ni la presiono, y la aparto sobre una superficie no inflamable'], c: 2, e: 'Una batería hinchada puede incendiarse. Se aparta y se lleva a reciclaje o a un servicio técnico.' }
        ]
      },
      {
        id: 'l0-estatica', titulo: 'Electricidad estática (ESD)', minutos: 4,
        bloques: [
          { t: 'p', x: 'Tu cuerpo acumula electricidad estática al caminar o frotar la ropa. Es la chispa que sientes al tocar una manilla. Esa descarga tiene un voltaje alto, pero dura muy poco.' },
          { t: 'p', x: 'A ti no te hace daño, pero los chips modernos tienen estructuras microscópicas que pueden dañarse con descargas que ni siquiera sientes. El daño puede no notarse de inmediato: el equipo falla días después.' },
          { t: 'tip', x: 'Usa pulsera antiestática conectada a tierra o a la alfombrilla, toca primero una superficie metálica conectada a tierra, y sujeta las placas por los bordes.' }
        ],
        quiz: [
          { q: '¿Por qué importa la electricidad estática si no la sientes?', o: ['No importa', 'Porque puede dañar chips aunque la descarga no se sienta', 'Porque descarga la batería'], c: 1, e: 'Descargas demasiado pequeñas para sentirlas pueden dañar componentes sensibles, como los MOSFET y los chips.' },
          { q: '¿Cómo se sujeta mejor una placa?', o: ['Por los bordes', 'Tocando los chips para sentir si están calientes', 'Da igual'], c: 0, e: 'Por los bordes evitas tocar componentes y pistas.' }
        ]
      }
    ],
    practicas: [
      {
        id: 'p0-mesa', titulo: 'Prepara tu mesa de trabajo', riesgo: 'verde', minutos: 30,
        objetivo: 'Tener un espacio ordenado y seguro antes de abrir cualquier equipo.',
        herramientas: [],
        pasos: [
          'Elige una superficie firme, despejada y lejos de líquidos.',
          'Asegúrate de tener buena luz; una lámpara orientable es ideal.',
          'Prepara recipientes pequeños para tornillos (una cubetera de hielo o tapas de frascos sirven).',
          'Si ya la tienes, coloca la alfombrilla antiestática y conecta la pulsera.',
          'Define un lugar seguro, sobre cerámica o metal, para dejar baterías sospechosas.'
        ],
        registrar: 'Saca una foto de tu mesa y anota qué te falta.',
        exito: 'Puedes desarmar un equipo sin perder tornillos y con buena visibilidad.'
      }
    ]
  },
  {
    n: 1, titulo: 'Fundamentos', meta: 'Entender voltaje, corriente y resistencia, y usar el multímetro.',
    lecciones: [
      {
        id: 'l1-vir', titulo: 'Voltaje, corriente y resistencia', minutos: 8,
        bloques: [
          { t: 'p', x: 'Una analogía útil es el agua en una tubería. El VOLTAJE (V, voltios) es la presión que empuja. La CORRIENTE (A, amperios) es cuánta agua pasa por segundo. La RESISTENCIA (Ω, ohmios) es lo estrecha que es la tubería.' },
          { t: 'p', x: 'Más presión → más caudal. Tubería más estrecha → menos caudal. Eso es la ley de Ohm: V = I × R. Despejando: I = V ÷ R y R = V ÷ I.' },
          { t: 'ej', x: 'Una pila de 9 V conectada a una resistencia de 1000 Ω: I = 9 ÷ 1000 = 0,009 A, que es lo mismo que 9 mA (miliamperios).' },
          { t: 'tip', x: 'Prefijos: m (mili) = milésima; k (kilo) = mil; M (mega) = millón. 4,7 kΩ = 4700 Ω. 250 mA = 0,25 A.' },
          { t: 'p', x: 'El voltaje siempre se mide ENTRE dos puntos (como la diferencia de altura entre dos lugares). La corriente es lo que fluye POR un camino.' }
        ],
        quiz: [
          { q: 'Una pila de 3 V alimenta una resistencia de 100 Ω. ¿Cuánta corriente circula?', o: ['0,03 A (30 mA)', '300 A', '33 A'], c: 0, e: 'I = V ÷ R = 3 ÷ 100 = 0,03 A = 30 mA.' },
          { q: '¿Cuántos ohmios son 2,2 kΩ?', o: ['22 Ω', '220 Ω', '2200 Ω'], c: 2, e: 'k = mil. 2,2 × 1000 = 2200 Ω.' },
          { q: 'En la analogía del agua, ¿qué representa el voltaje?', o: ['La cantidad de agua que pasa', 'La presión que empuja el agua', 'El grosor de la tubería'], c: 1, e: 'El voltaje es la "presión"; la corriente es el caudal; la resistencia, lo estrecho del paso.' }
        ]
      },
      {
        id: 'l1-multimetro', titulo: 'El multímetro', minutos: 10,
        bloques: [
          { t: 'p', x: 'La punta NEGRA va siempre en el conector COM. La punta ROJA va en el conector marcado V Ω (voltaje, resistencia y diodo) para casi todo lo que harás.' },
          { t: 'p', x: 'Modos principales: V⎓ (voltaje continuo: pilas, USB, baterías), V~ (voltaje alterno: no lo usarás todavía), Ω (resistencia), continuidad (pita si hay conexión) y prueba de diodo.' },
          { t: 'warn', x: 'Nunca midas resistencia ni continuidad en un circuito con energía: el resultado sale mal y puedes dañar el multímetro. Primero quita pilas o batería.' },
          { t: 'warn', x: 'Para medir CORRIENTE la punta roja va en otro conector (A o mA) y el multímetro se conecta en serie. Si después mides voltaje sin volver la punta a su sitio, provocas un cortocircuito. Por eso en estas etapas mediremos la corriente con un medidor USB.' },
          { t: 'tip', x: 'Si tu multímetro no es autorango, elige una escala mayor que lo que esperas medir. Para pilas de 1,5 o 9 V usa la escala de 20 V.' },
          { t: 'p', x: '"OL" en la pantalla significa fuera de rango (Over Limit). En resistencia o continuidad suele indicar que no hay conexión (circuito abierto).' }
        ],
        quiz: [
          { q: '¿En qué conector va la punta negra?', o: ['En COM', 'En A', 'En el que esté libre'], c: 0, e: 'Siempre en COM (común).' },
          { q: 'Quieres medir la resistencia de un componente en una radio. ¿Qué haces primero?', o: ['La enciendo para que el componente "funcione"', 'Le quito las pilas', 'Pongo el multímetro en V~'], c: 1, e: 'La resistencia se mide siempre sin energía en el circuito.' },
          { q: 'El multímetro muestra "OL" en modo resistencia. ¿Qué significa?', o: ['Que hay 0 Ω', 'Que está fuera de rango: normalmente, no hay conexión', 'Que la batería del multímetro está baja'], c: 1, e: 'OL = Over Limit. En resistencia suele indicar un circuito abierto.' }
        ]
      },
      {
        id: 'l1-serie', titulo: 'Serie y paralelo', minutos: 6,
        bloques: [
          { t: 'p', x: 'En SERIE, los componentes están uno detrás de otro: la misma corriente pasa por todos. En PARALELO, están lado a lado: todos reciben el mismo voltaje.' },
          { t: 'p', x: 'Pilas en serie (el + de una con el − de la siguiente) suman su voltaje: 2 pilas AA de 1,5 V dan unos 3 V. Por eso tantos aparatos llevan 2 o 4 pilas.' },
          { t: 'p', x: 'Resistencias en serie suman sus valores: 100 Ω + 220 Ω = 320 Ω. En paralelo, el total queda MENOR que la más pequeña.' },
          { t: 'tip', x: 'Por eso una resistencia medida dentro de la placa puede marcar menos de su valor: otros componentes en paralelo le "abren caminos" a la corriente del multímetro.' }
        ],
        quiz: [
          { q: 'Un control remoto usa 2 pilas AA de 1,5 V en serie. ¿Qué voltaje recibe?', o: ['1,5 V', 'Unos 3 V', '0,75 V'], c: 1, e: 'En serie los voltajes se suman: 1,5 + 1,5 = 3 V.' },
          { q: 'Dos resistencias de 1 kΩ en serie, ¿cuánto suman?', o: ['500 Ω', '1 kΩ', '2 kΩ'], c: 2, e: 'En serie se suman: 1 kΩ + 1 kΩ = 2 kΩ. (En paralelo darían 500 Ω.)' }
        ]
      }
    ],
    practicas: [
      {
        id: 'p1-pilas', titulo: 'Mide el voltaje de tus pilas', riesgo: 'verde', minutos: 20,
        objetivo: 'Usar el modo de voltaje continuo y comparar lo medido con el valor nominal.',
        herramientas: ['multímetro'],
        equipos: ['Control remoto', 'Radio / parlante', 'Juguete electrónico'],
        pasos: [
          'Junta varias pilas: nuevas, usadas y otras que creas agotadas.',
          'Multímetro en V⎓, escala de 20 V si no es autorango. Negra en COM y roja en VΩ.',
          'Roja en el polo +, negra en el −. Anota el valor de cada pila.',
          'Invierte las puntas en una de ellas: verás el mismo valor con signo negativo. Eso indica polaridad invertida, no un error.',
          'Ordena las pilas de mayor a menor voltaje.'
        ],
        registrar: 'El voltaje de cada pila y si era nueva o usada.',
        exito: 'Sabes distinguir una pila nueva (alrededor de 1,5–1,6 V en una AA alcalina) de una agotada (por debajo de 1,2 V aproximadamente).'
      },
      {
        id: 'p1-continuidad', titulo: '¿Qué conduce y qué no? (continuidad)', riesgo: 'verde', minutos: 15,
        objetivo: 'Usar el modo continuidad y entender qué significa que algo conduzca.',
        herramientas: ['multímetro'],
        pasos: [
          'Pon el multímetro en continuidad (símbolo de onda de sonido). Junta las puntas: debe pitar.',
          'Prueba objetos: una cuchara, papel de aluminio, un lápiz (la mina de grafito), plástico, madera y un cable.',
          'En cada uno, toca los dos extremos con las puntas.',
          'Anota cuáles pitan y cuáles no.'
        ],
        registrar: 'La lista de materiales que conducen y los que no.',
        exito: 'Entiendes que el pitido indica una conexión de baja resistencia y que "OL" indica que no hay paso.'
      },
      {
        id: 'p1-usb', titulo: 'Mide un cargador USB', riesgo: 'verde', minutos: 15,
        objetivo: 'Usar el medidor USB para ver voltaje y corriente reales mientras carga un teléfono.',
        herramientas: ['medidor usb'],
        equipos: ['Cargador / fuente USB', 'Celular'],
        pasos: [
          'Conecta el medidor USB al cargador, sin teléfono. Anota el voltaje (debería rondar los 5 V).',
          'Conecta un teléfono a través del medidor. Anota el voltaje y la corriente.',
          'Observa cómo cambia la corriente al encender la pantalla o abrir una app.',
          'Repite con otro cargador o cable y compara.'
        ],
        registrar: 'El voltaje sin carga, y el voltaje y la corriente con el teléfono conectado, para cada cargador.',
        exito: 'Puedes comparar cargadores y detectar uno débil (el voltaje cae mucho con carga).'
      }
    ]
  },
  {
    n: 2, titulo: 'Componentes', meta: 'Reconocer y probar los componentes básicos.',
    lecciones: [
      {
        id: 'l2-resistencias', titulo: 'Resistencias y código de colores', minutos: 8,
        bloques: [
          { t: 'p', x: 'Las resistencias con patas llevan bandas de colores. En las de 4 bandas: 2 cifras, un multiplicador y la tolerancia. En las de 5 bandas: 3 cifras, un multiplicador y la tolerancia.' },
          { t: 'ej', x: 'Marrón (1), negro (0), naranja (×1000), dorado (±5 %) = 10 × 1000 = 10 000 Ω = 10 kΩ, ±5 %.' },
          { t: 'p', x: 'La tolerancia indica cuánto puede desviarse el valor real. Una de 10 kΩ ±5 % puede medir entre 9,5 y 10,5 kΩ y estar perfecta.' },
          { t: 'tip', x: 'Usa la calculadora de colores de la Biblioteca para comprobar tus lecturas.' }
        ],
        quiz: [
          { q: 'Rojo (2), rojo (2), marrón (×10), dorado. ¿Cuál es el valor?', o: ['22 Ω', '220 Ω', '2,2 kΩ'], c: 1, e: '22 × 10 = 220 Ω.' },
          { q: 'Una resistencia de 1 kΩ ±5 % mide 1030 Ω. ¿Está bien?', o: ['Sí, está dentro de la tolerancia (950–1050 Ω)', 'No, debería marcar exactamente 1000', 'No se puede saber'], c: 0, e: 'El 5 % de 1000 es 50: cualquier valor entre 950 y 1050 Ω es correcto.' }
        ]
      },
      {
        id: 'l2-diodos', titulo: 'Diodos y LED', minutos: 7,
        bloques: [
          { t: 'p', x: 'Un diodo deja pasar la corriente en un solo sentido: del ánodo (+) al cátodo (−). La franja del cuerpo marca el cátodo.' },
          { t: 'p', x: 'En modo diodo, el multímetro muestra el voltaje que "consume" el diodo al conducir: aproximadamente 0,5–0,7 V en uno de silicio. Al revés, debe mostrar OL.' },
          { t: 'p', x: 'Un LED es un diodo que emite luz. Su voltaje al conducir es mayor y depende del color: aproximadamente de 1,6 V (rojo) a 3,3 V (azul o blanco).' },
          { t: 'warn', x: 'Un LED conectado directamente a una pila, sin resistencia, se quema. Siempre lleva una resistencia en serie que limite la corriente.' }
        ],
        quiz: [
          { q: 'En modo diodo, un diodo marca 0,6 V en un sentido y OL en el otro. ¿Cómo está?', o: ['Sano', 'En corto', 'Abierto'], c: 0, e: 'Es el comportamiento normal: conduce en un sentido y bloquea en el otro.' },
          { q: 'Un diodo marca cerca de 0 V en ambos sentidos. ¿Qué le pasa?', o: ['Está sano', 'Está en corto', 'Está abierto'], c: 1, e: 'Si conduce en los dos sentidos sin caída de voltaje, está en cortocircuito.' }
        ]
      },
      {
        id: 'l2-condensadores', titulo: 'Condensadores', minutos: 7,
        bloques: [
          { t: 'p', x: 'Un condensador almacena carga eléctrica por un rato. Se usa para filtrar el "ruido" de las alimentaciones y suavizar los voltajes.' },
          { t: 'p', x: 'Los cerámicos son pequeños y no tienen polaridad. Los electrolíticos son cilíndricos, de mayor capacidad, y SÍ tienen polaridad: la franja marca el negativo.' },
          { t: 'p', x: 'En los celulares, los condensadores cerámicos en corto son una causa frecuente de que el teléfono no encienda o se caliente.' },
          { t: 'warn', x: 'Los electrolíticos grandes de fuentes de 220 V pueden guardar una carga peligrosa durante mucho tiempo. No se tocan en estas etapas.' }
        ],
        quiz: [
          { q: '¿Cuál de estos condensadores tiene polaridad?', o: ['El cerámico', 'El electrolítico', 'Ninguno'], c: 1, e: 'El electrolítico tiene polaridad: si se instala al revés, puede dañarse o hincharse.' },
          { q: 'Un condensador está "en corto". ¿Qué marcará en continuidad?', o: ['OL', 'Pitará (casi 0 Ω)', 'Su capacidad en µF'], c: 1, e: 'En corto conduce directamente, así que el multímetro pita.' }
        ]
      }
    ],
    practicas: [
      {
        id: 'p2-resistencias', titulo: 'Lee y mide resistencias', riesgo: 'verde', minutos: 30,
        objetivo: 'Comparar el valor del código de colores con el valor medido.',
        herramientas: ['multímetro'],
        pasos: [
          'Consigue resistencias sueltas (un kit surtido de resistencias es barato y muy útil).',
          'Lee el código de colores de 5 resistencias y anota el valor (compruébalo con la calculadora de la Biblioteca).',
          'Mídelas en modo Ω sin tocar las patas con los dedos: tu cuerpo también conduce y altera la lectura.',
          'Calcula la diferencia: ¿cae dentro de la tolerancia?'
        ],
        registrar: 'Para cada resistencia: el valor según colores, el valor medido y si está dentro de la tolerancia.',
        exito: 'Lees el código sin calculadora y entiendes por qué el valor medido no es exacto.'
      },
      {
        id: 'p2-diodos', titulo: 'Prueba diodos y LED', riesgo: 'verde', minutos: 20,
        objetivo: 'Usar el modo diodo e identificar la polaridad.',
        herramientas: ['multímetro'],
        pasos: [
          'Multímetro en modo diodo.',
          'Con un LED suelto: roja en la pata larga y negra en la corta. Anota el valor; algunos LED se encienden débilmente.',
          'Invierte las puntas: debe marcar OL.',
          'Repite con diodos sueltos si tienes, y compara los valores.'
        ],
        registrar: 'El voltaje en directo de cada LED y diodo (y el color del LED).',
        exito: 'Identificas ánodo y cátodo y distingues un diodo sano de uno en corto o abierto.'
      },
      {
        id: 'p2-placa', titulo: 'Explora una placa vieja', riesgo: 'verde', minutos: 40,
        objetivo: 'Reconocer componentes reales por su forma y por la letra de la placa.',
        herramientas: ['destornillador', 'lupa'],
        equipos: ['Control remoto', 'Juguete electrónico', 'Radio / parlante', 'Placa suelta'],
        pasos: [
          'Elige un aparato de PILAS que ya no uses. Quita las pilas. NUNCA uses algo que se enchufe a 220 V.',
          'Ábrelo y saca fotos de la placa por ambos lados.',
          'Con lupa, busca las letras impresas: R, C, D, Q, L, U, F. Cuenta cuántos hay de cada tipo.',
          'Encuentra al menos una resistencia con colores y lee su valor.',
          'Busca la entrada de las pilas y sigue la pista hasta el primer componente.'
        ],
        registrar: 'Las fotos (en una reparación o en la ficha del equipo) y el conteo de componentes por tipo.',
        exito: 'Reconoces los componentes básicos en una placa real.'
      }
    ]
  },
  { n: 3, titulo: 'Soldadura', meta: 'Soldar y desoldar componentes con patas de forma segura.', proximamente: true, lecciones: [], practicas: [] },
  { n: 4, titulo: 'Teléfonos', meta: 'Desarmado, conectores, flex y cambio de módulos.', proximamente: true, lecciones: [], practicas: [] },
  { n: 5, titulo: 'Diagnóstico de placa', meta: 'Fuente de laboratorio, consumo y búsqueda de cortos.', proximamente: true, lecciones: [], practicas: [] },
  { n: 6, titulo: 'Avanzado', meta: 'Soldadura SMD, aire caliente y esquemáticos.', proximamente: true, lecciones: [], practicas: [] }
]

export const todasLasLecciones = () => ETAPAS.flatMap((e) => e.lecciones.map((l) => ({ ...l, etapa: e.n })))
export const todasLasPracticas = () => ETAPAS.flatMap((e) => e.practicas.map((p) => ({ ...p, etapa: e.n })))
