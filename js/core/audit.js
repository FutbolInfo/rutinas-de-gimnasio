/* Auditoría interna: comprueba la integridad de los datos y la coherencia
   de volumen/progresión. Reutilizable desde la app y desde los tests. */
(function (global) {
  'use strict';

  var M = global.Model;

  /* Ciclo de auditoría sobre un estado completo. Devuelve array de informes. */
  function run(state) {
    var report = [];
    function bad(name, detalle) { report.push({ ok: false, name: name, detalle: detalle }); }
    function ok(name, detalle) { report.push({ ok: true, name: name, detalle: detalle }); }

    if (!state || typeof state !== 'object') { bad('Estado global', 'Falta el objeto state.'); return report; }

    /* 1. ejercicios */
    if (!Array.isArray(state.ejercicios)) bad('Biblioteca', 'ejercicios no es un array.');
    else {
      var seen = {};
      var idsBad = 0, musBad = 0, dificBad = 0, equipoBad = 0;
      state.ejercicios.forEach(function (e) {
        if (!e || typeof e.id !== 'string') { idsBad++; return; }
        if (seen[e.id]) idsBad++; else seen[e.id] = true;
        if (!e.musculo || !M.muscleLabel(e.musculo)) musBad++;
        if (e.dificultad < 1 || e.dificultad > 3) dificBad++;
        (e.equipamiento || []).forEach(function (x) {
          if (!x || typeof x !== 'string') equipoBad++;
        });
        if (e.tipo && !M.TYPES[e.tipo]) { musBad++; }
      });
      if (!idsBad) ok('ejercicios:ids', 'Todos los ids son únicos y válidos.');
      else bad('ejercicios:ids', idsBad + ' ids duplicados o inválidos.');
      if (!musBad) ok('ejercicios:músculos', 'Grupos musculares y tipos reconocidos.');
      else bad('ejercicios:músculos', musBad + ' clasificaciones inválidas.');
      if (!dificBad) ok('ejercicios:dificultad', 'Dificultad dentro de 1-3.');
      else bad('ejercicios:dificultad', dificBad + ' dificultades fuera de rango.');
      if (!equipoBad) ok('ejercicios:equipo', 'Equipamiento válido.');
      else bad('ejercicios:equipo', equipoBad + ' equipamientos inválidos.');
    }

    /* sesiones */
    if (!Array.isArray(state.sesiones)) bad('sesiones', 'No es un array.');
    else {
      var badRefs = 0, badSets = 0, badDias = 0;
      state.sesiones.forEach(function (s) {
        if (s.dia !== null && (typeof s.dia !== 'number' || s.dia < 0 || s.dia > 6)) badDias++;
        (s.items || []).forEach(function (it) {
          if (!it || !M.findExercise(state, it.ejercicioId)) badRefs++;
          if (!Array.isArray(it.series) || !it.series.length) badSets++;
          (it.series || []).forEach(function (st) {
            if (st && (!isFinite(st.reps) || st.reps <= 0)) badSets++;
            if (st && st.peso < 0) badSets++;
          });
        });
      });
      if (!badRefs) ok('sesiones:referencias', 'Todas las referencias a ejercicios existen.');
      else bad('sesiones:referencias', badRefs + ' referencias rotas.');
      if (!badSets) ok('sesiones:series', 'Series definidas correctamente.');
      else bad('sesiones:series', badSets + ' series vacías o inválidas.');
      if (!badDias) ok('sesiones:días', 'Índices de día 0-6.');
      else bad('sesiones:días', badDias + ' días fuera de rango.');
    }

    /* historial: coherencia de fechas y marcas */
    if (Array.isArray(state.historial)) {
      var badDate = 0, badHref = 0;
      state.historial.forEach(function (h) {
        if (!h || !/^\d{4}-\d{2}-\d{2}$/.test(String(h.fecha))) badDate++;
        if (h.sesionId && !M.findSession(state, h.sesionId)) badHref++;
      });
      if (!badDate) ok('historial:fechas', 'Fechas ISO correctas.');
      else bad('historial:fechas', badDate + ' fechas inválidas.');
      if (!badHref) ok('historial:sesiones', 'Vínculo a sesiones ok.');
      else bad('historial:sesiones', badHref + ' sesiones inexistentes.');
    } else bad('historial', 'No hay historial (array obligatorio).');

    /* volumen semanal coherente */
    try {
      var vol = M.weeklyVolume(state, state.sesiones);
      var keys = Object.keys(vol);
      if (!keys.length) ok('volumen', 'Sin volumen programado todavía.');
      else {
        var warn = 0;
        keys.forEach(function (k) {
          var t = M.VOLUME_TARGETS[k];
          if (!t) { warn++; return; }
          var rango = t[state.settings.nivel] || t.i;
          if (vol[k] > rango[1] * 1.35) warn++;
        });
        if (!warn) ok('volumen', 'Volumen semanal dentro de márgenes razonables.');
        else bad('volumen', 'Algún grupo supera en exceso el rango objetivo.');
      }
    } catch (e) { bad('volumen', 'Error calculando volumen: ' + e.message); }

    return report;
  }

  global.Audit = { run: run };
})(this);