// guides.js — Guías de diagnóstico paso a paso.
//
// Cómo funcionan:
//  - Cada guía es un "árbol": un paso hace una pregunta y, según TU respuesta, lleva al siguiente.
//  - La app nunca supone un resultado: tú observas o mides y eliges la opción que corresponde.
//  - Si un paso tiene "medir", la app te pide anotar el valor real; queda guardado como medición.
//  - Los pasos finales ("fin") no dan un diagnóstico seguro: dan POSIBLES causas y qué hacer después.
//  - Todas las guías se quedan en riesgo verde o amarillo: sin abrir equipos conectados a 220 V.

export const GUIAS = [
  {
    id: 'celular-no-carga',
    titulo: 'Celular no carga',
    equipo: 'Celular',
    riesgo: 'verde',
    resumen: 'Descarta cable, cargador y suciedad del puerto antes de pensar en una falla interna.',
    inicio: 'p1',
    pasos: {
      p1: {
        titulo: 'Prueba con otro cable y otro cargador',
        instruccion: 'Usa un cable y un cargador que sepas que funcionan (pruébalos antes con otro teléfono). Conecta el celular a un enchufe de pared, no a la laptop.',
        porque: 'Los cables y cargadores fallan mucho más que los teléfonos. Es la causa más común y la más barata de descartar.',
        opciones: [{ texto: 'Ahora sí carga', ir: 'fin_cable' }, { texto: 'Sigue sin cargar', ir: 'p2' }]
      },
      p2: {
        titulo: 'Revisa el puerto de carga',
        instruccion: 'Con el teléfono apagado, ilumina el puerto con una linterna y míralo de cerca (mejor con lupa). Busca pelusa, tierra o pines doblados.',
        porque: 'La pelusa del bolsillo se compacta en el fondo del puerto e impide que el cable entre del todo.',
        opciones: [{ texto: 'Hay pelusa o suciedad', ir: 'p3' }, { texto: 'Está limpio', ir: 'p4' }, { texto: 'Veo pines doblados o rotos', ir: 'fin_puerto_danado' }]
      },
      p3: {
        titulo: 'Limpia el puerto con cuidado',
        instruccion: 'Con el teléfono APAGADO, retira la suciedad con un palillo de madera o plástico, sin hacer fuerza contra los contactos. Nunca uses objetos de metal. Termina con aire (sopla o usa una pera de aire).',
        porque: 'El metal puede hacer cortocircuito entre los pines o doblarlos. La madera y el plástico no conducen la electricidad.',
        riesgo: 'verde',
        opciones: [{ texto: 'Ahora carga', ir: 'fin_puerto_sucio' }, { texto: 'Sigue sin cargar', ir: 'p4' }]
      },
      p4: {
        titulo: 'Mide la corriente de carga',
        instruccion: 'Conecta un medidor USB entre el cargador y el cable. Deja el teléfono con la pantalla apagada y espera unos 30 segundos. Anota la corriente que marca.',
        porque: 'La corriente muestra si el teléfono está pidiendo energía. Si no hay corriente, el problema está antes de la batería: el cable, el puerto o el circuito de carga.',
        medir: { que: 'Corriente de carga', modo: 'corriente_dc', unidad: 'A', condicion: 'cargando', donde: 'Medidor USB entre el cargador y el cable' },
        opciones: [
          { texto: 'No tengo medidor USB', ir: 'fin_sin_medidor' },
          { texto: 'Marca 0 o casi 0', ir: 'p5' },
          { texto: 'Marca corriente, pero el % no sube o sube muy lento', ir: 'fin_lenta' }
        ]
      },
      p5: {
        titulo: 'Revisa si la batería está hinchada',
        instruccion: 'Sin abrir el teléfono, míralo de lado: ¿la pantalla o la tapa trasera están levantadas o separadas en algún borde? ¿Se mueve al presionarlo suavemente?',
        porque: 'Una batería hinchada es un riesgo de incendio. Si lo está, el diagnóstico se detiene aquí.',
        riesgo: 'amarillo',
        opciones: [{ texto: 'Sí, se ve levantada o hinchada', ir: 'fin_peligro' }, { texto: 'No, se ve normal', ir: 'fin_interno' }]
      },
      fin_cable: { fin: true, conclusion: 'El problema era el cable o el cargador.', siguientes: ['Desecha el cable o cargador defectuoso.', 'Anota cuál falló para no reutilizarlo.'] },
      fin_puerto_sucio: { fin: true, conclusion: 'La suciedad del puerto impedía la conexión.', siguientes: ['Revisa el puerto de vez en cuando.', 'Una funda que tape el puerto ayuda.'] },
      fin_puerto_danado: { fin: true, conclusion: 'Posible daño físico en el puerto de carga.', siguientes: ['El reemplazo del puerto o de su flex es una práctica de la etapa 4.', 'No intentes enderezar pines con metal.'] },
      fin_sin_medidor: { fin: true, conclusion: 'Sin medidor no se puede saber si llega corriente al teléfono.', siguientes: ['Un medidor USB es una de las primeras herramientas recomendadas: está en tu lista de Herramientas.', 'Mientras tanto, deja el teléfono una hora en un cargador de pared y observa si aparece el icono de carga.'] },
      fin_lenta: { fin: true, conclusion: 'El teléfono recibe energía, pero carga mal. Posibles causas (sin confirmar): cargador o cable de baja potencia, batería muy degradada, o el teléfono limitando la carga por temperatura.', siguientes: ['Prueba con el cargador original.', 'Revisa la salud de la batería (en Samsung, con la app Samsung Members o con ADB, como hicimos con el S20 FE).'] },
      fin_peligro: { fin: true, peligro: true, conclusion: '🔴 Batería posiblemente hinchada. Detén el diagnóstico.', siguientes: ['No lo cargues, no lo abras y no lo presiones.', 'Déjalo sobre una superficie no inflamable, lejos de otras cosas.', 'Llévalo a un servicio técnico para el cambio de batería.'] },
      fin_interno: { fin: true, conclusion: 'No llega corriente aunque el cable, el cargador y el puerto se ven bien. Posibles causas (sin confirmar): flex o conector de carga dañado por dentro, batería agotada por completo, o una falla del circuito de carga en la placa.', siguientes: ['Deja el teléfono 30–60 minutos en un cargador de pared y vuelve a medir.', 'Seguir requiere abrir el teléfono: es una práctica de la etapa 4, con la batería desconectada.'] }
    }
  },
  {
    id: 'celular-no-enciende',
    titulo: 'Celular no enciende',
    equipo: 'Celular',
    riesgo: 'verde',
    resumen: 'Distingue entre batería agotada, pantalla que no muestra imagen y un teléfono que realmente no arranca.',
    inicio: 'p1',
    pasos: {
      p1: {
        titulo: 'Primero, la seguridad: ¿batería hinchada?',
        instruccion: 'Sin abrirlo, mira el teléfono de lado: ¿la pantalla o la tapa están levantadas o separadas? ¿Está caliente sin estar en uso?',
        porque: 'Antes de cargar o manipular un teléfono que no enciende, hay que descartar una batería dañada.',
        riesgo: 'amarillo',
        opciones: [{ texto: 'Sí, se ve hinchado o está caliente', ir: 'fin_peligro' }, { texto: 'No, se ve normal', ir: 'p2' }]
      },
      p2: {
        titulo: 'Cárgalo con un cargador de pared',
        instruccion: 'Conéctalo 30–60 minutos a un cargador de pared que funcione (no a la laptop). Observa si aparece el icono de batería, si vibra o si se enciende alguna luz.',
        porque: 'Una batería descargada por completo puede necesitar un rato de carga antes de dar señales de vida. Los puertos USB de una laptop entregan poca corriente.',
        opciones: [{ texto: 'Aparece el icono de carga o vibra', ir: 'p3' }, { texto: 'No hace nada', ir: 'p4' }]
      },
      p3: {
        titulo: 'Intenta encenderlo o forzar el reinicio',
        instruccion: 'Mantén pulsado el botón de encendido. Si no arranca, prueba el reinicio forzado: en la mayoría de los Samsung, Bajar volumen + Encendido durante 10–15 segundos. En otras marcas suele ser parecido; búscalo para tu modelo.',
        porque: 'Un teléfono "congelado" con la pantalla negra parece apagado, pero el reinicio forzado lo despierta.',
        opciones: [{ texto: 'Enciende', ir: 'fin_descargado' }, { texto: 'No enciende', ir: 'p5' }]
      },
      p4: {
        titulo: 'Mide si consume corriente',
        instruccion: 'Conecta un medidor USB entre el cargador y el cable, y anota la corriente durante unos 30 segundos.',
        porque: 'Si consume corriente, el teléfono está "vivo" en algún nivel. Si marca 0, la energía no está entrando.',
        medir: { que: 'Corriente al conectar el cargador', modo: 'corriente_dc', unidad: 'A', condicion: 'cargando', donde: 'Medidor USB entre el cargador y el cable' },
        opciones: [
          { texto: 'No tengo medidor USB', ir: 'fin_sin_medidor' },
          { texto: 'Marca 0 o casi 0', ir: 'fin_no_consume' },
          { texto: 'Marca algo de corriente', ir: 'p5' }
        ]
      },
      p5: {
        titulo: '¿Está encendido pero sin imagen?',
        instruccion: 'Conéctalo a la laptop con un cable de datos. ¿Windows hace el sonido de dispositivo conectado o lo muestra en el Explorador? ¿Suena o vibra al recibir una llamada?',
        porque: 'A veces el teléfono funciona y lo que falla es la pantalla. Que el PC lo detecte prueba que el teléfono arrancó.',
        opciones: [{ texto: 'Sí, el PC lo detecta o suena', ir: 'fin_pantalla' }, { texto: 'No hay ninguna señal', ir: 'fin_no_arranca' }]
      },
      fin_peligro: { fin: true, peligro: true, conclusion: '🔴 Posible batería dañada. Detén el diagnóstico.', siguientes: ['No lo cargues ni lo abras.', 'Déjalo sobre una superficie no inflamable.', 'Llévalo a un servicio técnico para el cambio de batería.'] },
      fin_descargado: { fin: true, conclusion: 'El teléfono estaba descargado a fondo o colgado.', siguientes: ['Si pasa a menudo con la batería baja, la batería puede estar degradada (como en tu S20 FE). Revisa sus ciclos.'] },
      fin_sin_medidor: { fin: true, conclusion: 'Sin medidor no se puede saber si el teléfono toma corriente.', siguientes: ['Prueba la guía "Celular no carga".', 'Agrega el medidor USB a tus herramientas pendientes.'] },
      fin_no_consume: { fin: true, conclusion: 'No entra energía. Posibles causas (sin confirmar): cable o puerto de carga, batería agotada a fondo, o una falla en el circuito de carga.', siguientes: ['Haz la guía "Celular no carga" para descartar cable y puerto.', 'El diagnóstico interno es una práctica de las etapas 4 y 5.'] },
      fin_pantalla: { fin: true, conclusion: 'El teléfono arranca, pero no muestra imagen. Posible falla de la pantalla o de su conexión.', siguientes: ['Si puedes, haz una copia de tus datos conectándolo al PC.', 'El cambio de pantalla es una práctica de la etapa 4.'] },
      fin_no_arranca: { fin: true, conclusion: 'No hay señales de arranque. Posibles causas (sin confirmar): batería muy degradada, botón de encendido, software dañado o una falla de placa.', siguientes: ['Prueba el modo de recuperación o descarga del fabricante (en Samsung: con el cable conectado, Bajar + Subir volumen).', 'Si responde a esos modos, el problema es de software, no de hardware.'] }
    }
  },
  {
    id: 'equipo-pilas',
    titulo: 'Equipo a pilas no enciende',
    equipo: 'Radio, control remoto, juguete',
    riesgo: 'verde',
    resumen: 'Tu primera práctica de diagnóstico completa con el multímetro: pilas, contactos, interruptor y alimentación de la placa.',
    inicio: 'p1',
    pasos: {
      p1: {
        titulo: 'Mide cada pila',
        instruccion: 'Saca las pilas. Pon el multímetro en voltaje DC (V⎓), en el rango de 20 V si no es autorango. Punta roja en el + y negra en el − de cada pila. Anota el valor de la más baja.',
        porque: 'Es la causa más común. Una pila AA alcalina nueva marca alrededor de 1,5–1,6 V; por debajo de 1,2 V aproximadamente suele estar agotada para muchos aparatos.',
        medir: { que: 'Voltaje de la pila más baja', modo: 'voltaje_dc', unidad: 'V', condicion: 'apagado', donde: 'Bornes + y − de la pila, fuera del equipo' },
        opciones: [{ texto: 'Alguna está claramente baja', ir: 'p_cambiar' }, { texto: 'Todas están cerca de su voltaje nominal', ir: 'p2' }]
      },
      p_cambiar: {
        titulo: 'Cambia las pilas',
        instruccion: 'Pon pilas nuevas, respetando la polaridad marcada en el compartimento.',
        porque: 'Mezclar pilas viejas y nuevas acorta la vida de las nuevas. Cámbialas todas a la vez.',
        opciones: [{ texto: 'Ahora funciona', ir: 'fin_pilas' }, { texto: 'Sigue sin funcionar', ir: 'p2' }]
      },
      p2: {
        titulo: 'Revisa los contactos del portapilas',
        instruccion: 'Busca óxido (polvo blanco, verde o azulado) en los resortes y láminas. Si hay, límpialo con alcohol isopropílico y un cepillo. Si alguna pila se sulfató, usa guantes.',
        porque: 'El óxido no conduce bien la electricidad: aunque las pilas estén bien, la corriente no llega.',
        opciones: [{ texto: 'Había óxido; tras limpiar funciona', ir: 'fin_contactos' }, { texto: 'Estaba limpio o sigue sin funcionar', ir: 'p3' }]
      },
      p3: {
        titulo: 'Prueba el interruptor',
        instruccion: 'Sin pilas, abre el equipo (solo si es de pilas, nunca si se enchufa a 220 V). Pon el multímetro en continuidad. Coloca las puntas en los dos terminales del interruptor: en ENCENDIDO debe pitar y en APAGADO no.',
        porque: 'Los interruptores se desgastan y ensucian por dentro. Es una falla mecánica muy común.',
        opciones: [{ texto: 'Pita en encendido y no en apagado (está bien)', ir: 'p4' }, { texto: 'No pita en encendido', ir: 'fin_interruptor' }]
      },
      p4: {
        titulo: 'Mide el voltaje que llega a la placa',
        instruccion: 'Pon las pilas, enciende el equipo y mide el voltaje DC donde los cables del portapilas se sueldan a la placa (roja en +, negra en −).',
        porque: 'Así sabes si la energía llega a la placa. Si llega bien, la falla está en la placa; si no, está en el camino (cables, soldaduras o fusible).',
        medir: { que: 'Voltaje en la entrada de la placa', modo: 'voltaje_dc', unidad: 'V', condicion: 'encendido', donde: 'Soldaduras + y − de los cables del portapilas en la placa' },
        opciones: [{ texto: 'Llega casi el mismo voltaje que suman las pilas', ir: 'fin_placa' }, { texto: 'No llega, o llega mucho menos', ir: 'fin_cables' }]
      },
      fin_pilas: { fin: true, conclusion: 'Pilas agotadas.', siguientes: ['Recicla las pilas viejas en un punto de recolección.'] },
      fin_contactos: { fin: true, conclusion: 'Contactos oxidados.', siguientes: ['Saca las pilas si el equipo va a estar mucho tiempo sin usarse: así no se sulfatan.'] },
      fin_interruptor: { fin: true, conclusion: 'Interruptor defectuoso.', siguientes: ['A veces se recupera con limpiador de contactos.', 'Reemplazarlo es una práctica de soldadura (etapa 3).'] },
      fin_cables: { fin: true, conclusion: 'La energía se pierde antes de llegar a la placa. Posibles causas: cable cortado, soldadura fría o fusible abierto.', siguientes: ['Mide continuidad en cada cable, con el equipo sin pilas.', 'Busca un fusible (F) cerca de la entrada y mide su continuidad.'] },
      fin_placa: { fin: true, conclusion: 'La energía llega a la placa: la falla está en el circuito.', siguientes: ['Busca a simple vista componentes quemados, hinchados o soldaduras agrietadas.', 'El diagnóstico de placa se aprende en las etapas 2 a 5. Registra lo que veas con fotos.'] }
    }
  },
  {
    id: 'cargador-usb',
    titulo: 'Cargador USB: ¿da salida?',
    equipo: 'Cargador / fuente USB',
    riesgo: 'verde',
    resumen: 'Comprueba un cargador SIN abrirlo. Por dentro funciona con 220 V: abrirlo es riesgo rojo.',
    inicio: 'p1',
    pasos: {
      p1: {
        titulo: 'Inspección externa',
        instruccion: 'Sin enchufarlo, revisa la carcasa: ¿está rota, derretida o con olor a quemado? ¿Se calentaba mucho cuando se usaba?',
        porque: 'Un cargador dañado puede dejar expuestos los 220 V. Si hay daños, no se usa.',
        opciones: [{ texto: 'Tiene daños, olor o se calentaba', ir: 'fin_desechar' }, { texto: 'Se ve en buen estado', ir: 'p2' }]
      },
      p2: {
        titulo: 'Mide el voltaje sin carga',
        instruccion: 'Enchufa el cargador y conecta el medidor USB a su salida, sin ningún teléfono conectado. Anota el voltaje.',
        porque: 'USB estándar entrega 5 V (con un margen aproximado de 4,75–5,25 V). Los cargadores rápidos empiezan en 5 V y solo suben si el teléfono lo pide.',
        medir: { que: 'Voltaje de salida sin carga', modo: 'voltaje_dc', unidad: 'V', condicion: 'encendido', donde: 'Medidor USB en la salida del cargador' },
        opciones: [
          { texto: 'No tengo medidor USB', ir: 'fin_sin_medidor' },
          { texto: 'Marca cerca de 5 V', ir: 'p3' },
          { texto: 'Marca 0 V o muy poco', ir: 'fin_sin_salida' }
        ]
      },
      p3: {
        titulo: 'Mide con carga',
        instruccion: 'Conecta un teléfono a través del medidor. Anota el voltaje y la corriente mientras carga.',
        porque: 'Un cargador débil marca bien sin carga, pero su voltaje cae mucho cuando tiene que entregar corriente.',
        medir: { que: 'Voltaje con el teléfono cargando', modo: 'voltaje_dc', unidad: 'V', condicion: 'cargando', donde: 'Medidor USB entre el cargador y el cable' },
        opciones: [{ texto: 'El voltaje se mantiene y hay corriente', ir: 'fin_ok' }, { texto: 'El voltaje cae mucho', ir: 'fin_debil' }]
      },
      fin_desechar: { fin: true, peligro: true, conclusion: '🔴 Cargador dañado. No lo uses ni lo abras.', siguientes: ['Recíclalo como residuo electrónico.'] },
      fin_sin_medidor: { fin: true, conclusion: 'Sin medidor solo puedes probarlo cargando un teléfono que funcione bien.', siguientes: ['El medidor USB está en tu lista de herramientas recomendadas.'] },
      fin_sin_salida: { fin: true, conclusion: 'El cargador no entrega voltaje.', siguientes: ['No lo abras: por dentro trabaja con 220 V (riesgo rojo).', 'Reemplázalo.'] },
      fin_ok: { fin: true, conclusion: 'El cargador funciona correctamente.', siguientes: ['Si el teléfono sigue cargando mal, revisa el cable y el puerto con la guía "Celular no carga".'] },
      fin_debil: { fin: true, conclusion: 'El cargador no sostiene el voltaje con carga: está degradado o es de baja calidad.', siguientes: ['Reemplázalo por uno de una marca confiable.'] }
    }
  }
]
