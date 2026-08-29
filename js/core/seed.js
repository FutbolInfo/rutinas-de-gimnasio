/* Datos base: biblioteca de ejercicios de ejemplo clasificada por grupo
   muscular + plantillas de sesión por grupo y planes semanales precargados. */
(function (global) {
  'use strict';

  var M = global.Model;

  var seq = 0;
  function slug(nombre) {
    return 'seed-' + (++seq) + '-' + String(nombre).toLowerCase().replace(/\s+/g, '-').slice(0, 22);
  }

  /* Atajo para definir ejercicio de inventario. */
  function def(nombre, musculo, opts) {
    opts = opts || {};
    return {
      id: slug(nombre),
      nombre: nombre,
      musculo: musculo,
      muscSecundarios: opts.sec || [],
      equipamiento: opts.eq || [],
      patron: opts.patron || 'press',
      tipo: opts.tipo || 'hipertrofia',
      dificultad: opts.dif || 1,
      guia: opts.guia || '',
      tecnicas: opts.tec || '',
      favorito: false,
      personalizado: false
    };
  }

  var LIB = [];

  function push(e) { LIB.push(e); return e; }

  /* ---------------- Pecho ---------------- */
  push(def('Press de banca con barra', 'pecho', {
    eq: ['banco', 'barra'], patron: 'press', tipo: 'fuerza', dif: 3,
    guia: 'Túmbate con los pies firmes, baja la barra al pecho y empuja sin rebote.',
    tec: 'Codos a 45° del torso; hombros estables.'
  }));
  push(def('Press de banca inclinado con barra', 'pecho', {
    eq: ['banco', 'barra'], patron: 'press', tipo: 'hipertrofia', dif: 2,
    guia: 'Banco inclinado 30-45°, baja la barra a la parte alta del pecho y empuja.',
    tec: 'Banco de banca inclinado; 10-15 rep según intensidad (10 con +80% RM, 15 con 65% RM).'
  }));
  push(def('Aperturas en máquina (peck deck)', 'pecho', {
    eq: ['maquina'], patron: 'aperto', tipo: 'hipertrofia', dif: 1,
    guia: 'Sienta con los codos a la altura del pecho y junta los brazos apretando el pecho.',
    tec: 'No bloquees el recorrido; carga ligera y estiramiento al abrir.'
  }));
  push(def('Press de banca inclinado con mancuernas', 'pecho', {
    eq: ['banco', 'mancuernas'], patron: 'press', tipo: 'hipertrofia', dif: 2,
    guia: 'Banco 30-45°; baja las mancuernas hasta la línea del pecho y sube.',
    tec: 'Tronco estable, arco natural leve.'
  }));
  push(def('Press de pecho en máquina', 'pecho', {
    eq: ['maquina'], patron: 'maquina', tipo: 'hipertrofia', dif: 1,
    guia: 'Sienta alineando el manillar con el pecho, empuja siempre bajo control.',
    tec: 'No bloquees los codos al final.'
  }));
  push(def('Aperturas con mancuernas en banco', 'pecho', {
    eq: ['banco', 'mancuernas'], patron: 'aperto', tipo: 'hipertrofia', dif: 2,
    guia: 'Abre en arco con los codos sin flexionar, y junta el pecho en la cima.',
    tec: 'Carga ligera; el estiramiento es el objetivo.'
  }));
  push(def('Fondo en paralelas (dips)', 'pecho', {
    eq: ['barra', 'peso'], patron: 'press', tipo: 'fuerza', dif: 3,
    guia: 'Inclina el torso reforzando el pecho; baja a 90° y sube.',
    tec: 'Modera la profundidad si el hombro molesta.'
  }));
  push(def('Crucero de polea alto', 'pecho', {
    eq: ['polea'], patron: 'aperto', tipo: 'hipertrofia', dif: 1,
    guia: 'Desde poleas altas, junta las manos frente al pecho.', tec: ''
  }));
  push(def('Press de banca cerrado', 'pecho', {
    eq: ['banco', 'barra'], patron: 'press', tipo: 'hipertrofia', dif: 2, sec: ['triceps'],
    guia: 'Agarre al ancho de los hombros, codos pegados al torso.', tec: ''
  }));
  push(def('Flexiones (push-up)', 'pecho', {
    eq: ['peso'], patron: 'press', tipo: 'resistencia', dif: 1, sec: ['triceps', 'core'],
    guia: 'Cuerpo recto, baja hasta ángulo de 90° en el codo.', tec: ''
  }));

  /* ---------------- Espalda ---------------- */
  push(def('Dominadas', 'espalda', {
    eq: ['barra', 'peso'], patron: 'jalon', tipo: 'fuerza', dif: 3,
    guia: 'Lleva el pecho a la barra apretando los omóplatos; bajar controlado.',
    tec: 'Sin balanceo; añade lastre solo cuando completes 10 reps.'
  }));
  push(def('Jalón al pecho en polea', 'espalda', {
    eq: ['polea'], patron: 'jalon', tipo: 'hipertrofia', dif: 1,
    guia: 'Tira la barra hasta la clavícula manteniendo el tronco erguido.', tec: ''
  }));
  push(def('Remo con barra', 'espalda', {
    eq: ['barra'], patron: 'remo', tipo: 'hipertrofia', dif: 2,
    guia: 'Espalda neutra, lleva la barra al abdomen tirando del codo atrás.', tec: ''
  }));
  push(def('Remo con mancuerna (banco)', 'espalda', {
    eq: ['mancuernas', 'banco'], patron: 'remo', tipo: 'hipertrofia', dif: 2,
    guia: 'Una rodilla y mano en el banco, remo hasta la cadera.', tec: ''
  }));
  push(def('Remo sentado en polea baja', 'espalda', {
    eq: ['polea'], patron: 'remo', tipo: 'hipertrofia', dif: 1,
    guia: 'Lleva el mango al ombligo con la espalda estable.', tec: ''
  }));
  push(def('Peso muerto con barra', 'espalda', {
    eq: ['barra'], patron: 'bisagra', tipo: 'fuerza', dif: 3, sec: ['isquios', 'gluteos'],
    guia: 'Cadera atrás con la espalda recta y levanta extendiendo la cadera.', tec: 'Lumbares neutras.'
  }));
push(def('Pull-over en polea', 'espalda', {
    eq: ['polea'], patron: 'jalon', tipo: 'hipertrofia', dif: 2,
    guia: 'Con brazos estirados, baja el mango por la vertical sin doblar los codos.', tec: ''
  }));
  push(def('Remo bajo en polea / máquina', 'espalda', {
    eq: ['maquina'], patron: 'remo', tipo: 'hipertrofia', dif: 1,
    guia: 'Máquina de remo sentado con agarre cerrado.', tec: ''
  }));
  push(def('Remo en máquina sentado', 'espalda', {
    eq: ['maquina'], patron: 'remo', tipo: 'hipertrofia', dif: 1,
    guia: 'Remo en máquina con pecho apoyado, lleva los codos atrás apretando el dorsal.',
    tec: '10-15 rep según intensidad (10 con +80% RM, 15 con 65% RM).'
  }));
  push(def('Tracción al mentón en polea', 'espalda', {
    eq: ['polea'], patron: 'jalon', tipo: 'hipertrofia', dif: 2, sec: ['biceps', 'triceps'],
    guia: 'Jalón al pecho con agarre estrecho, enfatizando el dorsal.', tec: ''
  }));

  /* ---------------- Hombros ---------------- */
  push(def('Press militar de pie con barra', 'hombros', {
    eq: ['barra'], patron: 'press', tipo: 'fuerza', dif: 3, sec: ['triceps'],
    guia: 'Empuja sobre la cabeza y baja a la clavícula.', tec: 'Abdomen firme.'
  }));
  push(def('Press de mancuernas sentado', 'hombros', {
    eq: ['mancuernas', 'banco'], patron: 'press', tipo: 'hipertrofia', dif: 2, sec: ['triceps'],
    guia: 'Empuja hasta la extensión, baja a las orejas.', tec: ''
  }));
  push(def('Elevación lateral con mancuernas', 'hombros', {
    eq: ['mancuernas'], patron: 'isol', tipo: 'hipertrofia', dif: 1, sec: ['trapecio'],
    guia: 'Sube abierto hasta la altura del hombro con algo de flexión de codo.', tec: ''
  }));
  push(def('Elevación frontal con mancuernas', 'hombros', {
    eq: ['mancuernas'], patron: 'isol', tipo: 'hipertrofia', dif: 1,
    guia: 'Sube por delante hasta el nivel del hombro.', tec: ''
  }));
  push(def('Pájaros (deltoide posterior)', 'hombros', {
    eq: ['mancuernas'], patron: 'isol', tipo: 'hipertrofia', dif: 2,
    guia: 'Con el torso a 45°, abre los brazos hacia atrás.', tec: ''
  }));
  push(def('Press de hombro en máquina', 'hombros', {
    eq: ['maquina'], patron: 'maquina', tipo: 'hipertrofia', dif: 1, sec: ['triceps'],
    guia: 'Sentado en la máquina, empuja por encima de la cabeza.', tec: ''
  }));

  /* ---------------- Bíceps ---------------- */
  push(def('Curl de bíceps con barra', 'biceps', {
    eq: ['barra'], patron: 'isol', tipo: 'hipertrofia', dif: 1,
    guia: 'Flexiona los codos sin balancear el cuerpo.', tec: ''
  }));
  push(def('Curl de bíceps sentado en banco', 'biceps', {
    eq: ['mancuernas', 'banco'], patron: 'isol', tipo: 'hipertrofia', dif: 1,
    guia: 'Sentado con el respaldo a 85-90°, curl con ambas mancuernas sin balancear.',
    tec: 'Respaldo casi vertical; 10-15 rep según intensidad (10 con +80% RM, 15 con 65% RM).'
  }));
  push(def('Curl de bíceps en banco con barra Z', 'biceps', {
    eq: ['barra', 'banco'], patron: 'isol', tipo: 'hipertrofia', dif: 1,
    guia: 'En banco de bíceps, curl con barra Z manteniendo los brazos sobre el apoyo.',
    tec: 'Agarre en Z para muñecas cómodas; 10-15 rep según intensidad.'
  }));
  push(def('Curl con mancuernas alterno', 'biceps', {
    eq: ['mancuernas'], patron: 'isol', tipo: 'hipertrofia', dif: 1,
    guia: 'Alterna brazos con supinación al subir.', tec: ''
  }));
  push(def('Curl martillo con mancuernas', 'biceps', {
    eq: ['mancuernas'], patron: 'isol', tipo: 'hipertrofia', dif: 1, sec: ['braquiorradial'],
    guia: 'Agarras neutro, sube como curl clásico.', tec: ''
  }));
  push(def('Curl con barra Z', 'biceps', {
    eq: ['barra'], patron: 'isol', tipo: 'hipertrofia', dif: 1,
    guia: 'Curl clásico con agarre en barra Z para muñecas cómodas.', tec: ''
  }));
  push(def('Curl en polea (barra recta)', 'biceps', {
    eq: ['polea'], patron: 'isol', tipo: 'hipertrofia', dif: 1,
    guia: 'Polea baja, curl manteniendo los codos al cuerpo.', tec: ''
  }));

  /* ---------------- Tríceps ---------------- */
  push(def('Extensión de tríceps en polea (cuerda)', 'triceps', {
    eq: ['polea'], patron: 'isol', tipo: 'hipertrofia', dif: 1,
    guia: 'Codos fijos al cuerpo, extiende los antebrazos y abre la cuerda.', tec: ''
  }));
  push(def('Press francés con barra', 'triceps', {
    eq: ['barra'], patron: 'isol', tipo: 'hipertrofia', dif: 2,
    guia: 'Tumbado con brazos verticales, baja tras la cabeza flexionando los codos.', tec: ''
  }));
  push(def('Fondos en banco', 'triceps', {
    eq: ['banco', 'peso'], patron: 'isol', tipo: 'hipertrofia', dif: 1,
    guia: 'Baja la cadera flexionando los codos y sube empujando.', tec: ''
  }));
  push(def('Fondos en paralelas (tríceps)', 'triceps', {
    eq: ['barra', 'peso'], patron: 'press', tipo: 'hipertrofia', dif: 2,
    guia: 'Torso erguido para cargar el tríceps; baja a 90° y empuja sin balanceo.',
    tec: '3 series de 10 rep. Si en la 3ª llegas a 8 y no puedes más, descansa 30 s y haz las 2 que faltan.'
  }));
  push(def('Extensión de tríceps por encima de la cabeza', 'triceps', {
    eq: ['mancuernas'], patron: 'isol', tipo: 'hipertrofia', dif: 2,
    guia: 'Mancuerna o carga tras-nuca, extiende por encima.', tec: ''
  }));
  push(def('Flexiones diamante (tríceps)', 'triceps', {
    eq: ['peso'], patron: 'isol', tipo: 'resistencia', dif: 2, sec: ['pecho'],
    guia: 'Manos juntas bajo el pecho, baja con los codos pegados.', tec: ''
  }));

  /* ---------------- Cuádriceps ---------------- */
  push(def('Sentadilla con barra (trasera)', 'cuadriceps', {
    eq: ['barra'], patron: 'sentadilla', tipo: 'fuerza', dif: 3, sec: ['gluteos', 'isquios'],
    guia: 'Cadera hacia atrás y profundo bajo control, sube empujando el suelo.', tec: 'Rodillas con la dirección de los pies.'
  }));
  push(def('Sentadilla frontal', 'cuadriceps', {
    eq: ['barra'], patron: 'sentadilla', tipo: 'fuerza', dif: 3, sec: ['gluteos', 'core'],
    guia: 'Barra frente a los hombros, tronco vertical, a baja total de cadera.', tec: ''
  }));
  push(def('Prensa de piernas 45°', 'cuadriceps', {
    eq: ['maquina'], patron: 'maquina', tipo: 'hipertrofia', dif: 2, sec: ['gluteos', 'gemelos'],
    guia: 'Desciende controlando hasta 90° y extiende sin cerrar las rodillas.', tec: ''
  }));
  push(def('Extensión de cuádriceps en máquina', 'cuadriceps', {
    eq: ['maquina'], patron: 'isol', tipo: 'hipertrofia', dif: 1,
    guia: 'Extiende la pierna hasta el bloqueo.', tec: ''
  }));
  push(def('Zancadas caminando con mancuernas', 'cuadriceps', {
    eq: ['mancuernas'], patron: 'zancada', tipo: 'hipertrofia', dif: 2, sec: ['gluteos', 'isquios'],
    guia: 'Paso largo y controlado, rodilla trasera casi a suelo.', tec: ''
  }));
  push(def('Sentadilla búlgara', 'cuadriceps', {
    eq: ['mancuernas', 'banco'], patron: 'sentadilla', tipo: 'hipertrofia', dif: 3, sec: ['gluteos'],
    guia: 'Pie trasero elevado en el banco, baja en vertical.', tec: ''
  }));

  /* ---------------- Isquios ---------------- */
  push(def('Peso muerto rumano', 'isquios', {
    eq: ['barra'], patron: 'bisagra', tipo: 'fuerza', dif: 3, sec: ['gluteos', 'espalda'],
    guia: 'Barra junto a las piernas, cadera atrás bajando el torso; vuelve con glúteos.', tec: 'Espalda recta siempre.'
  }));
  push(def('Curl femoral tumbado en máquina', 'isquios', {
    eq: ['maquina'], patron: 'isol', tipo: 'hipertrofia', dif: 1,
    guia: 'Flexiona las piernas llevando los talones al glúteo contra la resistencia.', tec: ''
  }));
  push(def('Buenos días con barra', 'isquios', {
    eq: ['barra'], patron: 'bisagra', tipo: 'fuerza', dif: 3, sec: ['espalda', 'gluteos'],
    guia: 'Con la barra en trapecio, flexiona el tronco con cadera atrás.', tec: 'Equivale a la bisagra; solo intermedio+.'
  }));
  push(def('Extensión de cadera en máquina (kickback)', 'isquios', {
    eq: ['maquina', 'polea'], patron: 'isol', tipo: 'hipertrofia', dif: 1, sec: ['gluteos'],
    guia: 'Empuja el pie hacia atrás extendiendo la cadera.', tec: ''
  }));

  /* ---------------- Glúteos ---------------- */
  push(def('Hip thrust con barra', 'gluteos', {
    eq: ['banco', 'barra'], patron: 'bisagra', tipo: 'hipertrofia', dif: 2, sec: ['isquios'],
    guia: 'Apóyata la espalda en el banco y sube la cadera hasta alinear el tronco.', tec: 'En el punto alto, contracción del gluteo.'
  }));
  push(def('Empuje de cadera en máquina', 'gluteos', {
    eq: ['maquina'], patron: 'maquina', tipo: 'hipertrofia', dif: 1, sec: ['isquios'],
    guia: 'Mantén el pecho y hombros únicamente en las almohadillas; sube con la cadera.', tec: ''
  }));
  push(def('Elevación de cadera con bandas', 'gluteos', {
    eq: ['banda', 'peso'], patron: 'bisagra', tipo: 'resistencia', dif: 1,
    guia: 'Banda alrededor de conductos, empuja la rodilla hacia afuera y sube la cadera.', tec: ''
  }));
  push(def('Patada (kickback) con polea', 'gluteos', {
    eq: ['polea'], patron: 'isol', tipo: 'hipertrofia', dif: 1, sec: ['isquios'],
    guia: 'Con el tobillo en el agarre, lleva la pierna recta hacia atrás.', tec: ''
  }));
  push(def('Puente de glúteos en máquina', 'gluteos', {
    eq: ['maquina'], patron: 'maquina', tipo: 'hipertrofia', dif: 1, sec: ['isquios'],
    guia: 'Tumbado, con las rodillas sobre la plataforma, sube la cadera.', tec: ''
  }));

  /* ---------------- Gemelos ---------------- */
  push(def('Gemelos en máquina de pie', 'gemelos', {
    eq: ['maquina'], patron: 'isol', tipo: 'resistencia', dif: 1,
    guia: 'De pie sobre la plataforma, sube a las puntas y baja al estiramiento.', tec: ''
  }));
  push(def('Gemelos sentado en máquina', 'gemelos', {
    eq: ['maquina'], patron: 'isol', tipo: 'resistencia', dif: 1,
    guia: 'Rodillas flexionadas a 90°, sube las puntas contra el apoyo.', tec: ''
  }));
  push(def('Gemelos con mancuernas sobre escalón', 'gemelos', {
    eq: ['mancuernas'], patron: 'isol', tipo: 'resistencia', dif: 2,
    guia: 'Apoyo de las puntas en un escalón, estira y sube.', tec: ''
  }));
  push(def('Gemelos a una pierna', 'gemelos', {
    eq: ['peso'], patron: 'isol', tipo: 'resistencia', dif: 1,
    guia: 'De pie en el borde de un escalón, sube con una sola pierna.', tec: ''
  }));
  push(def('Elevación de gemelos en multipower con déficit', 'gemelos', {
    eq: ['maquina'], patron: 'isol', tipo: 'hipertrofia', dif: 1,
    guia: 'En multipower con un disco bajo el talón para crear déficit; sube a las puntas y baja al estiramiento.',
    tec: '10-15 rep según intensidad (10 con +80% RM, 15 con 65% RM).'
  }));

  /* ---------------- Abductores ---------------- */
  push(def('Apertura de abductores en máquina', 'abductores', {
    eq: ['maquina'], patron: 'isol', tipo: 'hipertrofia', dif: 1,
    guia: 'Sentado en la máquina, abre las piernas contra la resistencia y vuelve controlado.',
    tec: '10-15 rep según intensidad (10 con +80% RM, 15 con 65% RM).'
  }));
  push(def('Cierre de abductores en máquina', 'abductores', {
    eq: ['maquina'], patron: 'isol', tipo: 'hipertrofia', dif: 1,
    guia: 'Sentado en la máquina de abductores en posición de cierre, junta las piernas contra la resistencia.',
    tec: '10-15 rep según intensidad (10 con +80% RM, 15 con 65% RM).'
  }));

  /* ---------------- Core ---------------- */
  push(def('Plancha boca abajo', 'core', {
    eq: ['peso'], patron: 'core', tipo: 'resistencia', dif: 1,
    guia: 'Apóyate en antebrazos y puntas, cuerpo en línea.', tec: 'Abajo las caderas.'
  }));
  push(def('Plancha lateral', 'core', {
    eq: ['peso'], patron: 'core', tipo: 'resistencia', dif: 1,
    guia: 'Sobre codo y borde del pie, cadera alineada con el cuerpo.', tec: ''
  }));
  push(def('Encogimientos (crunch)', 'core', {
    eq: ['peso'], patron: 'core', tipo: 'hipertrofia', dif: 1,
    guia: 'Flexiona el torso levantando los hombros del suelo.', tec: ''
  }));
  push(def('Levantamiento de piernas colgado', 'core', {
    eq: ['barra'], patron: 'core', tipo: 'fuerza', dif: 3,
    guia: 'Cuelga y sube las piernas rectas hasta las caderas.', tec: ''
  }));
  push(def('Giros rusos con mancuerna', 'core', {
    eq: ['mancuernas'], patron: 'core', tipo: 'hipertrofia', dif: 2,
    guia: 'Sentado con el torso un poco inclinado, gira el tronco a cada lado.', tec: ''
  }));
  push(def('Plancha con brazo extendido', 'core', {
    eq: ['peso'], patron: 'core', tipo: 'resistencia', dif: 2,
    guia: 'Como la plancha, con los brazos estirados y las manos apoyadas.', tec: ''
  }));
  push(def('Elevación de rodillas colgado', 'core', {
    eq: ['barra'], patron: 'core', tipo: 'fuerza', dif: 2,
    guia: 'Cuelga y sube las rodillas hacia el pecho.', tec: ''
  }));
  push(def('Suizo (ab-wheel)', 'core', {
    eq: ['maquina'], patron: 'core', tipo: 'hipertrofia', dif: 2,
    guia: 'Con la rueda abdominal, rueda hacia delante manteniendo el cuerpo tenso.', tec: ''
  }));

  /* ---------------- Barra de ayuda ---------------- */

  function findByName(nombre) {
    for (var i = 0; i < LIB.length; i++) {
      if (LIB[i].nombre === nombre) return LIB[i];
    }
    return null;
  }

  /* Plantillas: rutinas base que se copian al arrancar primera vez o por botón.
     Por defecto se cargan 3 rutinas en 3 días: Pecho y Bíceps, Dorsal y Tríceps, Piernas. */
  var TEMPLATES = null;

  function buildTemplates() {
    if (TEMPLATES) return TEMPLATES;
    function T(nombre, mus, lista, nota) {
      var ids = lista.map(findByName).filter(Boolean).map(function (e) { return e.id; });
      return { id: 'tp-' + String(nombre).replace(/\s+/g, '-').toLowerCase(), nombre: nombre, musculos: [mus], ids: ids, nota: nota || '' };
    }
    var CAL = 'Calentamiento: 2 series con poco peso (o sin peso en barra) del primer ejercicio, 10-15 rep. ' +
      'Descanso 1-2 min entre series (2 min en el tercer ejercicio de cada músculo). ' +
      'Bebe un sorbo de agua tras cada serie (obligatorio cada 2-3 series).';
    TEMPLATES = [
      T('Pecho y Bíceps', 'pecho', [
        'Press de banca inclinado con barra',
        'Curl de bíceps sentado en banco',
        'Aperturas en máquina (peck deck)',
        'Curl de bíceps en banco con barra Z',
        'Curl en polea (barra recta)',
        'Press de pecho en máquina'
      ], CAL),
      T('Dorsal y Tríceps', 'espalda', [
        'Fondos en paralelas (tríceps)',
        'Jalón al pecho en polea',
        'Extensión de tríceps por encima de la cabeza',
        'Remo en máquina sentado',
        'Extensión de tríceps en polea (cuerda)',
        'Pull-over en polea'
      ], CAL),
      T('Piernas', 'cuadriceps', [
        'Prensa de piernas 45°',
        'Curl femoral tumbado en máquina',
        'Elevación de gemelos en multipower con déficit',
        'Apertura de abductores en máquina',
        'Extensión de cuádriceps en máquina',
        'Sentadilla búlgara',
        'Cierre de abductores en máquina'
      ], 'Calentamiento: 15 min de estiramientos y movilidad de caderas y flexibilidad de piernas.'),
      T('Espalda + bíceps', 'espalda', ['Jalón al pecho en polea', 'Remo con barra', 'Remo con mancuerna (banco)', 'Pull-over en polea', 'Curl de bíceps con barra'], CAL),
      T('Full body', 'todos', ['Sentadilla con barra (trasera)', 'Press de banca con barra', 'Remo con barra', 'Plancha boca abajo'], CAL)
    ];
    return TEMPLATES;
  }

  /* Plan semanal por defecto: las 3 rutinas en lunes, miércoles y viernes. */
  function exampleWeek() {
    var tpls = buildTemplates();
    return {
      lunes: tpls[0],
      miercoles: tpls[1],
      viernes: tpls[2]
    };
  }

  global.Seed = {
    SEED_VERSION: 2,
    buildSeed: function () { return LIB.map(function (e) { return M.newExercise(e); }); },
    templates: function () { return buildTemplates(); },
    exampleWeek: exampleWeek
  };
})(this);