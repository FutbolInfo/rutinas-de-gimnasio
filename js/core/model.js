/* Modelo de dominio: grupos musculares, tipos de entrenamiento, niveles,
   volumen semanal, progresión y estructura de datos. Funciones puras, sin DOM. */
(function (global) {
  'use strict';

  /* ---------- utilidades de fecha ---------- */

  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function toDateStr(d) {
    return (d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()));
  }

  function parseDate(s) {
    if (!s) return null;
    var m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return null;
    return new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10));
  }

  function addDays(d, n) {
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    x.setDate(x.getDate() + n);
    return x;
  }

  function nowWeekStart() {
    var d = new Date();
    var dow = (d.getDay() + 6) % 7; /* lunes = 0 */
    return toDateStr(addDays(new Date(d.getFullYear(), d.getMonth(), d.getDate()), -dow));
  }

  var uidSeq = 0;
  function uid() {
    uidSeq = (uidSeq + 1) % 100000;
    return 'g' + Date.now().toString(36) + uidSeq.toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function isNum(v) { return typeof v === 'number' && isFinite(v); }

  /* ---------- constantes ---------- */

  var MUSCLES = [
    { id: 'pecho',      label: 'Pecho',      super: 'superior' },
    { id: 'espalda',    label: 'Espalda',    super: 'superior' },
    { id: 'hombros',    label: 'Hombros',    super: 'superior' },
    { id: 'biceps',     label: 'Bíceps',     super: 'brazos'   },
    { id: 'triceps',    label: 'Tríceps',    super: 'brazos'   },
    { id: 'cuadriceps', label: 'Cuádriceps', super: 'piernas'  },
    { id: 'isquios',    label: 'Isquios',    super: 'piernas'  },
    { id: 'gluteos',    label: 'Glúteos',    super: 'piernas'  },
    { id: 'gemelos',    label: 'Gemelos',    super: 'piernas'  },
    { id: 'abductores', label: 'Abductores', super: 'piernas'  },
    { id: 'core',       label: 'Core',       super: 'core'     }
  ];

  var TYPES = {
    fuerza:      { label: 'Fuerza',      repsMin: 1,  repsMax: 6,  descanso: 180, restIso: 150 },
    hipertrofia: { label: 'Hipertrofia', repsMin: 10, repsMax: 15, descanso: 90,  restIso: 60 },
    resistencia: { label: 'Resistencia', repsMin: 14, repsMax: 20, descanso: 90,  restIso: 60  }
  };

  var LEVELS = {
    principiante: { label: 'Principiante', mult: 0.75, rir: 2 },
    intermedio:   { label: 'Intermedio',   mult: 1,    rir: 1 },
    avanzado:     { label: 'Avanzado',     mult: 1.2,  rir: 1 }
  };

  var DIFF = { 1: 'Básico', 2: 'Medio', 3: 'Avanzado' };

  var EQUIPMENT = [
    { id: 'barra',      label: 'Barra' },
    { id: 'mancuernas', label: 'Mancuernas' },
    { id: 'polea',      label: 'Polea' },
    { id: 'maquina',    label: 'Máquina' },
    { id: 'banco',      label: 'Banco' },
    { id: 'kettlebell', label: 'Kettlebell' },
    { id: 'peso',       label: 'Peso corporal' },
    { id: 'banda',      label: 'Banda elástica' }
  ];

  var DAY = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

  var PATTERNS = {
    press:    'Press',   remo:    'Remo',   jalon:  'Jalón',  aperto: 'Apertura',
    sentadilla: 'Sentadilla', bisagra: 'Bisagra', zancada: 'Zancada',
    maquina: 'Máquina', isol: 'Aislamiento', core: 'Core', elev: 'Elevación'
  };

  /* Volumen semanal objetivo (series) por músculo y nivel */
  var VOLUME_TARGETS = {
    pecho:      { p: [6, 8],    i: [10, 14], a: [16, 20] },
    espalda:    { p: [6, 8],    i: [10, 14], a: [16, 20] },
    hombros:    { p: [3, 5],    i: [6, 8],   a: [10, 12] },
    biceps:     { p: [3, 4],    i: [5, 7],   a: [8, 10]  },
    triceps:    { p: [3, 4],    i: [5, 7],   a: [8, 10]  },
    cuadriceps: { p: [6, 8],    i: [9, 13],  a: [15, 20] },
    isquios:    { p: [3, 4],    i: [5, 7],   a: [8, 12]  },
    gluteos:    { p: [3, 4],    i: [5, 7],   a: [8, 10]  },
    gemelos:    { p: [2, 3],    i: [3, 4],   a: [5, 8]   },
    abductores: { p: [2, 3],    i: [3, 4],   a: [5, 6]   },
    core:       { p: [3, 4],    i: [5, 7],   a: [8, 10]  }
  };

  var muscleIndex = {};
  MUSCLES.forEach(function (m) { muscleIndex[m.id] = m; });

  function muscleLabel(id) {
    var m = muscleIndex[id];
    return m ? m.label : String(id || '');
  }

  function muscleSuper(id) {
    var m = muscleIndex[id];
    return m ? m.super : 'superior';
  }

  /* ---------- constructores del estado ---------- */

  function emptySettings() {
    return {
      nombre: 'Deportista',
      nivel: 'intermedio',
      unidad: 'kg',
      inicioSemana: nowWeekStart()
    };
  }

  function newExercise(data) {
    data = data || {};
    return {
      id: data.id || uid(),
      nombre: String(data.nombre || ''),
      musculo: data.musculo || 'pecho',
      muscSecundarios: Array.isArray(data.muscSecundarios) ? data.muscSecundarios.slice(0, 4) : [],
      equipamiento: Array.isArray(data.equipamiento) ? data.equipamiento.slice(0, 3) : [],
      patron: data.patron || 'press',
      tipo: data.tipo || 'hipertrofia',
      dificultad: clamp(isNum(data.dificultad) ? data.dificultad : 1, 1, 3),
      guia: String(data.guia || ''),
      tecnicas: String(data.tecnicas || ''),
      favorito: !!data.favorito,
      personalizado: !!data.personalizado
    };
  }

  function newExerciseSet() {
    return { reps: 10, peso: 0, rir: 2, hecho: false };
  }

  function newSessionItem(exercise) {
    return {
      id: uid(),
      ejercicioId: exercise ? exercise.id : null,
      series: [newExerciseSet(), newExerciseSet(), newExerciseSet()],
      descanso: 90,
      nota: '',
      pesoObjetivo: 0
    };
  }

  function newSession() {
    return {
      id: uid(),
      nombre: 'Sesión nueva',
      dia: null,
      musculos: [],
      items: [],
      nota: '',
      favorito: false,
      plantilla: null
    };
  }

  function emptyState() {
    return {
      version: 1,
      seedVersion: 2,
      settings: emptySettings(),
      ejercicios: [],
      sesiones: [],
      plantillas: [],
      historial: [],
      meta: { createdAt: new Date().toISOString() }
    };
  }

  /* ---------- búsqueda ---------- */

  function findExercise(state, id) {
    for (var i = 0; i < state.ejercicios.length; i++) {
      if (state.ejercicios[i].id === id) return state.ejercicios[i];
    }
    return null;
  }

  function findSession(state, id) {
    for (var i = 0; i < state.sesiones.length; i++) {
      if (state.sesiones[i].id === id) return state.sesiones[i];
    }
    return null;
  }

  function findExerciseByName(state, nombre) {
    var n = String(nombre || '').trim().toLowerCase();
    for (var i = 0; i < state.ejercicios.length; i++) {
      if (String(state.ejercicios[i].nombre || '').toLowerCase() === n) return state.ejercicios[i];
    }
    return null;
  }

  /* ---------- volumen ---------- */

  function sessionVolume(state, session) {
    var vol = {};
    (session.items || []).forEach(function (it) {
      var ex = findExercise(state, it.ejercicioId);
      if (!ex) return;
      var key = ex.musculo;
      vol[key] = (vol[key] || 0) + (Array.isArray(it.series) ? it.series.length : 0);
    });
    return vol;
  }

  function weeklyVolume(state, sessions) {
    var vol = {};
    (sessions || []).forEach(function (s) {
      var v = sessionVolume(state, s);
      Object.keys(v).forEach(function (k) { vol[k] = (vol[k] || 0) + v[k]; });
    });
    return vol;
  }

  /* La configuración usa nombres completos ("intermedio"), mientras que la
     tabla histórica de objetivos conserva claves compactas (p/i/a). Centralizar
     esta traducción evita que cada vista tenga que conocer ese detalle. */
  function volumeTarget(muscleId, level) {
    var targets = VOLUME_TARGETS[muscleId];
    if (!targets) return [0, 0];
    var key = { principiante: 'p', intermedio: 'i', avanzado: 'a' }[level] || 'i';
    return targets[key] || targets.i || [0, 0];
  }

  function defaultSetsFor(tipo, dificultad) {
    if (tipo === 'fuerza') return dificultad >= 3 ? 5 : 4;
    if (tipo === 'resistencia') return dificultad >= 3 ? 4 : 3;
    return dificultad >= 3 ? 5 : 4;
  }

  /* ---------- progresión ---------- */

  function e1rm(peso, reps) {
    if (!isNum(peso) || !isNum(reps) || reps <= 0) return 0;
    return peso * (1 + reps / 30);
  }

  function suggestedLoad(marks) {
    if (!marks || !marks.length) return 0;
    var bestWeight = 0, bestReps = 0;
    marks.forEach(function (m) {
      if (isNum(m.peso) && m.peso > bestWeight) { bestWeight = m.peso; bestReps = m.reps || 0; }
    });
    if (bestWeight <= 0 || bestReps <= 0) return 0;
    var next = bestWeight * 1.025;
    return Math.round(next * 2) / 2;
  }

  global.Model = {
    MUSCLES, TYPES, LEVELS, DIFF, EQUIPMENT, DAY, PATTERNS, VOLUME_TARGETS,
    uid, clamp, isNum,
    toDateStr, parseDate, addDays, nowWeekStart,
    muscleLabel, muscleSuper,
    emptySettings, newExercise, newSession, newSessionItem, newExerciseSet, emptyState,
    findExercise, findSession, findExerciseByName,
    sessionVolume, weeklyVolume, volumeTarget, defaultSetsFor,
    e1rm, suggestedLoad
  };
})(this);
