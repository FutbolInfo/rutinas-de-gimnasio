/* Rutinas de Gimnasio — app principal.
   Estado, persistencia, navegación de pestañas y delegación de acciones. */
(function (global) {
  'use strict';

  var M = global.Model;
  var UI = global.UI;

  var state = null;
  var currentTab = 'week';
  var gymActive = false;
  var persistTimer = null;
  var currentSessionId = null; /* sesión abierta en el editor */

  var TABS = ['week', 'library', 'history', 'config'];

  /* ---------- inicialización ---------- */

  function init() {
    global.Store.load().then(function (saved) {
      state = normalize(saved || M.emptyState());
      seedIfEmpty();
      buildShell();
      render();
      /* persiste tras migración de seed para que la nueva semana quede guardada */
      if (saved && saved.seedVersion !== state.seedVersion) {
        global.Store.save(state).catch(function () {});
      }
    });
  }

  function normalize(saved) {
    if (!saved) return M.emptyState();
    var base = M.emptyState();
    base.settings = Object.assign({}, base.settings, saved.settings || {});
    base.ejercicios = Array.isArray(saved.ejercicios) ? saved.ejercicios : [];
    base.sesiones = Array.isArray(saved.sesiones) ? saved.sesiones : [];
    base.plantillas = Array.isArray(saved.plantillas) ? saved.plantillas : [];
    base.historial = Array.isArray(saved.historial) ? saved.historial : [];
    base.seedVersion = saved.seedVersion || 1;
    if (!base.settings.inicioSemana) base.settings.inicioSemana = M.nowWeekStart();
    return base;
  }

  function seedIfEmpty() {
    var currentVersion = global.Seed.SEED_VERSION || 2;
    var staleSeed = !state.seedVersion || state.seedVersion < currentVersion;

    if (!state.ejercicios.length) {
      state.ejercicios = global.Seed.buildSeed();
    } else if (staleSeed) {
      /* migración: añade los ejercicios nuevos que faltan en una biblioteca ya guardada */
      var seedLib = global.Seed.buildSeed();
      seedLib.forEach(function (e) {
        if (!M.findExercise(state, e.id)) state.ejercicios.push(e);
      });
    }

    if (!state.sesiones.length || staleSeed) {
      var week = global.Seed.exampleWeek();
      var oldPlantillas = state.plantillas.slice();
      var keep = [];
      if (staleSeed) {
        /* conserva las sesiones personalizadas: sin plantilla, renombradas o con items editados */
        state.sesiones.forEach(function (s) {
          var isDefault = !!s.plantilla && oldPlantillas.some(function (p) {
            return p.id === s.plantilla && p.nombre === s.nombre;
          });
          if (!isDefault) keep.push(s);
        });
      }
      state.sesiones = [];
      var days = { lunes: 0, martes: 1, miercoles: 2, jueves: 3, viernes: 4, sabado: 5, domingo: 6 };
      Object.keys(week).forEach(function (key) {
        var t = week[key];
        if (t && t.ids && t.ids.length) {
          var s = M.newSession();
          s.nombre = t.nombre;
          s.dia = days[key];
          s.musculos = [t.musculos[0] === 'todos' ? 'core' : t.musculos[0]];
          s.plantilla = t.id;
          s.nota = t.nota || '';
          t.ids.forEach(function (exId) {
            var ex = M.findExercise(state, exId);
            if (ex) {
              var item = M.newSessionItem(ex);
              var sets = M.defaultSetsFor(ex.tipo, ex.dificultad);
              item.series = [];
              for (var i = 0; i < sets; i++) item.series.push(M.newExerciseSet());
              item.descanso = M.TYPES[ex.tipo] ? M.TYPES[ex.tipo].descanso : 90;
              s.items.push(item);
            }
          });
          if (s.items.length) state.sesiones.push(s);
        }
      });
      keep.forEach(function (s) { state.sesiones.push(s); });
    }
    if (!state.plantillas.length || staleSeed) {
      state.plantillas = global.Seed.templates();
    }
    state.seedVersion = currentVersion;
  }

  /* ---------- persistencia ---------- */

  function persist() {
    if (persistTimer) clearTimeout(persistTimer);
    persistTimer = setTimeout(function () {
      global.Store.save(M.emptyState ? state : state).catch(function (e) {
        console.warn('No se pudo guardar', e);
      });
    }, 300);
  }

  function saveNow() {
    return global.Store.save(state).catch(function (e) {
      console.warn('No se pudo guardar', e);
    });
  }

  /* ---------- cáscara ---------- */

  function buildShell() {
    var app = document.getElementById('app');
    app.innerHTML =
      '<header class="top">' +
      '<div class="brand"><span class="brand-ic">' + UI.icon('dumbbell', 24) + '</span><span>Rutinas de Gimnasio</span></div>' +
      '<nav class="tabs" id="tabs">' +
      '<button class="tab" data-tab="week">' + UI.icon('calendar', 16) + ' <span>Semana</span></button>' +
      '<button class="tab" data-tab="library">' + UI.icon('library', 16) + ' <span>Ejercicios</span></button>' +
      '<button class="tab" data-tab="history">' + UI.icon('chart', 16) + ' <span>Progreso</span></button>' +
      '<button class="tab" data-tab="config">' + UI.icon('cog', 16) + ' <span>Ajustes</span></button>' +
      '</nav></header>' +
      '<main id="view"></main>' +
      '<div id="print-root"></div>' +
      '<div id="snackbar"></div>' +
      '<div id="modal-host"></div>';

    document.getElementById('tabs').addEventListener('click', function (e) {
      var b = e.target.closest('[data-tab]');
      if (b) goto(b.dataset.tab);
    });
  }

  function goto(tab) {
    if (TABS.indexOf(tab) === -1) return;
    currentTab = tab;
    gymActive = false;
    render();
  }

  function render() {
    var host = document.getElementById('view');
    if (gymActive) { global.GymMode.render(actions()); return; }
    /* reemplaza el host para no acumular listeners entre renders */
    var fresh = host.cloneNode(false);
    if (host.parentNode) host.parentNode.replaceChild(fresh, host);
    host = fresh;
    var V = { week: global.CalendarView, library: global.LibraryView, history: global.HistoryView, config: global.ConfigView }[currentTab];
    if (V && V.render) V.render(host, state, actions());
    syncTabs();
  }

  function syncTabs() {
    document.querySelectorAll('.tabs .tab').forEach(function (b) {
      b.classList.toggle('active', b.dataset.tab === currentTab);
    });
  }

  /* ---------- acciones ---------- */

  function actions() {
    return {
      navWeek: navWeek,
      navThis: navThis,
      newSessionOnDay: newSessionOnDay,
      openSession: openSession,
      gymSession: gymSession,
      sessionMenu: sessionMenu,
      moveSession: moveSession,
      dropSession: dropSession,
      addTemplate: addTemplate,
      clearWeek: clearWeek,
      refresh: function () { render(); },
      goto: goto,
      notifyCompleto: function () { UI.snack('¡Sesión completa!'); },
      newExercise: openExerciseEditor,
      toggleFav: toggleExerciseFav,
      viewExercise: viewExercise,
      addExerciseToSession: addExerciseToSession,
      setName: function (v) { state.settings.nombre = v; persist(); },
      setLevel: setLevel,
      setUnit: function (v) { state.settings.unidad = v; persist(); },
      exportData: exportData,
      importData: importData,
      resetData: resetData,
      runAudit: runAudit,
      printWeek: printWeek,
      printDay: printDay,
      persist: persist,
      saveNow: saveNow
    };
  }

  /* semana */
  function navWeek(days) {
    var cur = M.parseDate(state.settings.inicioSemana);
    state.settings.inicioSemana = M.toDateStr(M.addDays(cur, days));
    persist(); render();
  }
  function navThis() {
    state.settings.inicioSemana = M.nowWeekStart();
    persist(); render();
  }

  function newSessionOnDay(day) {
    var s = M.newSession();
    s.dia = day;
    s.nombre = M.DAY[day] + ' — sesión';
    state.sesiones.push(s);
    currentSessionId = s.id;
    persist();
    openSession(s.id);
  }

  function openSession(id) {
    var s = M.findSession(state, id);
    if (!s) return;
    currentSessionId = id;
    var body = UI.el('div', 'session-wrap');
    body.innerHTML = global.SessionView.renderCard(state, s, actions());
    UI.dialog({
      title: 'Sesión del día',
      body: body,
      actions: [
        { label: 'Cerrar', kind: 'ghost' },
        { label: 'Entrenar ahora', kind: 'primary', onClick: function () { gymSession(id); } }
      ]
    });
    bindSessionDom(body, s);
  }

  function bindSessionDom(container, ses) {
    container.addEventListener('click', function (e) {
      var el = e.target.closest ? e.target.closest('[data-act]') : null;
      if (!el) return;
      var act = el.dataset.act;
      var a = actions();
      if (act === 'it-add') addItemToSession(ses);
      else if (act === 'it-del') removeItemFromSession(ses, parseInt(el.dataset.ix, 10));
      else if (act === 'it-move') moveItemInSession(ses, parseInt(el.dataset.ix, 10));
      else if (act === 'sv-fav') { ses.favorito = !ses.favorito; persist(); render(); }
      else if (act === 'sv-save') {
        global.SessionView.save(state, ses, container);
        persist();
        UI.snack('Sesión guardada.');
      }
    });
  }

  function addItemToSession(ses) {
    var select = UI.el('div', 'qa-form');
    var options = state.ejercicios.map(function (e) {
      return '<option value="' + e.id + '">' + UI.escapeHTML(e.nombre) + ' — ' + M.muscleLabel(e.musculo) + '</option>';
    }).join('');
    select.innerHTML = '<label>Ejercicio' + '<select id="add-ex" class="input">' + options + '</select></label>';
    UI.dialog({
      title: 'Añadir ejercicio a la sesión',
      body: select,
      actions: [
        { label: 'Cancelar', kind: 'ghost' },
        { label: 'Añadir', kind: 'primary', onClick: function () {
          var exId = UI.qs('#add-ex').value;
          var ex = M.findExercise(state, exId);
          if (ex) {
            var item = M.newSessionItem(ex);
            var sets = M.defaultSetsFor(ex.tipo, ex.dificultad);
            item.series = [];
            for (var i = 0; i < sets; i++) item.series.push(M.newExerciseSet());
            item.descanso = M.TYPES[ex.tipo] ? M.TYPES[ex.tipo].descanso : 90;
            ses.items.push(item);
            persist();
            openSession(ses.id);
          }
        } }
      ]
    });
  }

  function removeItemFromSession(ses, ix) {
    UI.confirm('¿Quitar este ejercicio de la sesión?', 'Quitar').then(function (ok) {
      if (!ok) return;
      ses.items.splice(ix, 1);
      persist();
      openSession(ses.id);
    });
  }

  function moveItemInSession(ses, ix) {
    var select = UI.el('div', 'qa-form');
    var options = ses.items.map(function (it, i) {
      var ex = M.findExercise(state, it.ejercicioId);
      return '<option value="' + i + '"' + (i === ix ? ' selected' : '') + '>' + (ex ? ex.nombre : 'Item') + '</option>';
    }).join('');
    select.innerHTML = '<label>Mover «' + (function () {
      var ex = M.findExercise(state, ses.items[ix].ejercicioId);
      return UI.escapeHTML(ex ? ex.nombre : '?');
    })() + '» a la posición</label>' +
      '<select id="mv-pos" class="input">' + options + '</select>';
    UI.dialog({
      title: 'Reordenar ejercicio',
      body: select,
      actions: [
        { label: 'Cancelar', kind: 'ghost' },
        { label: 'Mover', kind: 'primary', onClick: function () {
          var to = parseInt(UI.qs('#mv-pos').value, 10);
          if (to >= 0 && to < ses.items.length) {
            var item = ses.items.splice(ix, 1)[0];
            ses.items.splice(to, 0, item);
            persist();
            openSession(ses.id);
          }
        } }
      ]
    });
  }

  function gymSession(id) {
    var s = M.findSession(state, id);
    if (!s) return;
    gymActive = true;
    currentTab = 'week';
    global.GymMode.start(state, s, actions());
  }

  function sessionMenu(id) {
    var s = M.findSession(state, id);
    if (!s) return;
    var body = UI.el('div', 'item-menu');
    var btns = [
      { label: UI.icon('edit', 15) + ' Abrir / editar', fn: function () { openSession(id); } },
      { label: UI.icon('play', 15) + ' Entrenar ahora', fn: function () { gymSession(id); } },
      { label: UI.icon('copy', 15) + ' Duplicar', fn: function () { duplicateSession(id); } },
      { label: UI.icon('move', 15) + ' Mover a otro día…', fn: function () { moveSession(id); } },
      { label: UI.icon('star', 15) + (s.favorito ? ' Quitar de favoritos' : ' Marcar como favorita'), fn: function () { toggleSessionFav(id); } },
      { label: UI.icon('trash', 15) + ' Eliminar', fn: function () { deleteSession(id); } }
    ];
    btns.forEach(function (b) {
      var btn = UI.el('button', 'btn blocked ghost', b.label);
      btn.addEventListener('click', b.fn);
      body.appendChild(btn);
    });
    UI.dialog({ title: s.nombre, body: body, actions: [{ label: 'Cerrar', kind: 'ghost' }] });
  }

  function duplicateSession(id) {
    var s = M.findSession(state, id);
    if (!s) return;
    var copy = JSON.parse(JSON.stringify(s));
    copy.id = M.uid();
    copy.nombre = s.nombre + ' (copia)';
    copy.favorito = false;
    copy.dia = s.dia;
    state.sesiones.push(copy);
    persist(); render();
    UI.snack('Sesión duplicada.');
  }

  function moveSession(id) {
    var s = M.findSession(state, id);
    if (!s) return;
    var body = UI.el('div', 'qa-form');
    body.innerHTML = '<label>Día' +
      '<select id="mv-day" class="input">' +
      M.DAY.map(function (d, i) {
        return '<option value="' + i + '"' + (s.dia === i ? ' selected' : '') + '>' + d + '</option>';
      }).join('') + '<option value=""' + (s.dia === null ? ' selected' : '') + '>Sesión libre</option></select></label>';
    UI.dialog({
      title: 'Mover sesión',
      body: body,
      actions: [
        { label: 'Cancelar', kind: 'ghost' },
        { label: 'Mover', kind: 'primary', onClick: function () {
          var v = UI.qs('#mv-day').value;
          /* liberar el día destino si está ocupado */
          state.sesiones.forEach(function (other) {
            if (other.id !== id && other.dia === parseInt(v, 10)) other.dia = null;
          });
          s.dia = v === '' ? null : parseInt(v, 10);
          persist(); render();
          UI.snack('Sesión movida.');
        } }
      ]
    });
  }

  /* mover por drag & drop: mismo comportamiento que moveSession pero directo al día */
  function dropSession(sid, day) {
    var s = M.findSession(state, sid);
    if (!s) return;
    if (day === s.dia) return;
    if (day < 0 || day > 6) return;
    /* liberar el día destino si está ocupado */
    state.sesiones.forEach(function (other) {
      if (other.id !== sid && other.dia === day) other.dia = null;
    });
    s.dia = day;
    persist(); render();
    UI.snack('Sesión movida a ' + M.DAY[day] + '.');
  }

  function toggleSessionFav(id) {
    var s = M.findSession(state, id);
    if (s) { s.favorito = !s.favorito; persist(); render(); }
  }

  function deleteSession(id) {
    UI.confirm('¿Eliminar esta sesión? El histórico registrado se conserva.', 'Eliminar').then(function (ok) {
      if (!ok) return;
      state.sesiones = state.sesiones.filter(function (s) { return s.id !== id; });
      persist(); render();
    });
  }

  function addTemplate() {
    var body = UI.el('div', 'qa-form');
    body.innerHTML = '<label>Plantilla' +
      '<select id="tpl-sel" class="input">' +
      state.plantillas.map(function (t) {
        return '<option value="' + t.id + '">' + UI.escapeHTML(t.nombre) + '</option>';
      }).join('') + '</select></label>' +
      '<label>Día' +
      '<select id="tpl-day" class="input">' +
      M.DAY.map(function (d, i) { return '<option value="' + i + '">' + d + '</option>'; }).join('') +
      '</select></label>';
    UI.dialog({
      title: 'Añadir plantilla a la semana',
      body: body,
      actions: [
        { label: 'Cancelar', kind: 'ghost' },
        { label: 'Añadir', kind: 'primary', onClick: function () {
          var tplId = UI.qs('#tpl-sel').value;
          var day = parseInt(UI.qs('#tpl-day').value, 10);
          var tpl = state.plantillas.filter(function (t) { return t.id === tplId; })[0];
          if (!tpl) return;
          state.sesiones.forEach(function (other) { if (other.dia === day) other.dia = null; });
          var s = M.newSession();
          s.nombre = tpl.nombre;
          s.dia = day;
          s.musculos = [tpl.musculos[0] === 'todos' ? 'core' : tpl.musculos[0]];
          s.plantilla = tpl.id;
          tpl.ids.forEach(function (exId) {
            var ex = M.findExercise(state, exId);
            if (!ex) return;
            var item = M.newSessionItem(ex);
            var sets = M.defaultSetsFor(ex.tipo, ex.dificultad);
            item.series = [];
            for (var i = 0; i < sets; i++) item.series.push(M.newExerciseSet());
            item.descanso = M.TYPES[ex.tipo] ? M.TYPES[ex.tipo].descanso : 90;
            s.items.push(item);
          });
          if (s.items.length) { state.sesiones.push(s); persist(); render(); }
        } }
      ]
    });
  }

  function clearWeek() {
    UI.confirm('Se eliminarán todas las sesiones de la semana actual. El histórico se conserva. ¿Continuar?', 'Vaciar semana').then(function (ok) {
      if (!ok) return;
      state.sesiones = state.sesiones.filter(function (s) { return s.dia === null; });
      persist(); render();
    });
  }

  /* biblioteca */
  function openExerciseEditor() {
    var body = global.LibraryView.exerciseForm(null);
    UI.dialog({
      title: 'Nuevo ejercicio',
      body: body,
      actions: [
        { label: 'Cancelar', kind: 'ghost' },
        { label: 'Crear ejercicio', kind: 'primary', onClick: function () {
          var data = global.LibraryView.collectForm(null);
          if (!data.nombre) { UI.snack('El nombre es obligatorio.', 'err'); return; }
          state.ejercicios.push(M.newExercise(data));
          persist(); render();
          UI.snack('Ejercicio creado.');
        } }
      ]
    });
  }

  function toggleExerciseFav(id) {
    var e = M.findExercise(state, id);
    if (e) { e.favorito = !e.favorito; persist(); render(); }
  }

  function viewExercise(id) {
    var e = M.findExercise(state, id);
    if (!e) return;
    var body = UI.el('div', 'ex-detail');
    body.innerHTML =
      '<h3>' + UI.escapeHTML(e.nombre) + '</h3>' +
      '<div class="ex-tags"><span class="tag">' + M.muscleLabel(e.musculo) + '</span>' +
      '<span class="tag">' + M.DIFF[e.dificultad] + '</span>' +
      '<span class="tag">' + (M.TYPES[e.tipo] ? M.TYPES[e.tipo].label : '') + '</span></div>' +
      (e.guia ? '<p><strong>Ejecución:</strong> ' + UI.escapeHTML(e.guia) + '</p>' : '') +
      (e.tecnicas ? '<p><strong>Técnica:</strong> ' + UI.escapeHTML(e.tecnicas) + '</p>' : '') +
      '<p><strong>Equipamiento:</strong> ' + (e.equipamiento || []).map(function (x) {
        var found = null;
        M.EQUIPMENT.forEach(function (q) { if (q.id === x) found = q; });
        return UI.escapeHTML(found ? found.label : x);
      }).join(', ') + '</p>';
    UI.dialog({
      title: 'Detalle del ejercicio',
      body: body,
      actions: [
        { label: 'Cerrar', kind: 'ghost' },
        e.personalizado ? { label: 'Editar', kind: 'primary', onClick: function () { editExercise(id); } } : { label: 'Añadir a sesión', kind: 'primary', onClick: function () { addExerciseToSession(id); } }
      ]
    });
  }

  function editExercise(id) {
    var e = M.findExercise(state, id);
    if (!e) return;
    var body = global.LibraryView.exerciseForm(e);
    UI.dialog({
      title: 'Editar ejercicio',
      body: body,
      actions: [
        { label: 'Cancelar', kind: 'ghost' },
        { label: 'Guardar', kind: 'primary', onClick: function () {
          var data = global.LibraryView.collectForm(e);
          if (!data.nombre) { UI.snack('El nombre es obligatorio.', 'err'); return; }
          e.nombre = data.nombre;
          e.musculo = data.musculo;
          e.tipo = data.tipo;
          e.dificultad = data.dificultad;
          e.patron = data.patron;
          e.equipamiento = data.equipamiento;
          e.guia = data.guia;
          e.tecnicas = data.tecnicas;
          persist(); render();
          UI.snack('Ejercicio actualizado.');
        } }
      ]
    });
  }

  function addExerciseToSession(id) {
    promptSessionPick(function (target) {
      if (!target) { UI.snack('Crea primero una sesión.', 'err'); return; }
      var ex = M.findExercise(state, id);
      if (!ex) return;
      var item = M.newSessionItem(ex);
      var sets = M.defaultSetsFor(ex.tipo, ex.dificultad);
      item.series = [];
      for (var i = 0; i < sets; i++) item.series.push(M.newExerciseSet());
      item.descanso = M.TYPES[ex.tipo] ? M.TYPES[ex.tipo].descanso : 90;
      target.items.push(item);
      persist(); render();
      UI.snack('Ejercicio añadido a ' + target.nombre + '.');
    });
  }

  function promptSessionPick(cb) {
    if (!state.sesiones.length) { cb(null); return; }
    if (state.sesiones.length === 1) { cb(state.sesiones[0]); return; }
    var body = UI.el('div', 'qa-form');
    body.innerHTML = '<label>Sesión destino' +
      '<select id="pk-ses" class="input">' +
      state.sesiones.map(function (s) {
        return '<option value="' + s.id + '">' + UI.escapeHTML(s.nombre) + '</option>';
      }).join('') + '</select></label>';
    UI.dialog({
      title: 'Añadir ejercicio a sesión',
      body: body,
      actions: [
        { label: 'Cancelar', kind: 'ghost', onClick: function () { cb(null); } },
        { label: 'Añadir', kind: 'primary', onClick: function () {
          var sid = UI.qs('#pk-ses').value;
          cb(M.findSession(state, sid));
        } }
      ]
    });
  }

  /* ajustes */
  function setLevel(level) {
    state.settings.nivel = level;
    /* reescalar sesiones existentes */
    state.sesiones.forEach(function (s) {
      (s.items || []).forEach(function (it) {
        var ex = M.findExercise(state, it.ejercicioId);
        if (ex) {
          var sets = M.defaultSetsFor(ex.tipo, ex.dificultad);
          if (it.series.length !== sets) {
            var news = [];
            for (var i = 0; i < sets; i++) {
              news.push(it.series[i] ? it.series[i] : M.newExerciseSet());
            }
            it.series = news;
          }
        }
      });
    });
    persist(); render();
    UI.snack('Nivel actualizado y volumen reescalado.');
  }

  function exportData() {
    var json = global.Store.exportJSON(state);
    var stamp = M.toDateStr(new Date());
    UI.download('rutinas-gimnasio-' + stamp + '.json', json);
    UI.snack('Copia exportada.');
  }

  function importData() {
    var input = document.getElementById('import-file');
    if (!input) {
      input = document.createElement('input');
      input.type = 'file';
      input.id = 'import-file';
      input.accept = '.json,application/json';
      input.style.display = 'none';
      document.body.appendChild(input);
    }
    input.onchange = function () {
      var file = input.files && input.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var res = global.Store.importJSON(String(reader.result));
        if (!res.ok || !res.data) {
          UI.snack(res.error || 'Archivo no válido.', 'err');
          return;
        }
        state = normalize(res.data);
        seedIfEmpty();
        persist();
        render();
        UI.snack('Datos importados.');
      };
      reader.readAsText(file);
    };
    input.value = '';
    input.click();
  }

  function resetData() {
    UI.confirm('Se restablecerá la copia de ejemplo (biblioteca y semana). Se pierde tu trabajo actual. ¿Continuar?', 'Restablecer').then(function (ok) {
      if (!ok) return;
      state = M.emptyState();
      seedIfEmpty();
      global.Store.clear().catch(function () {});
      persist();
      render();
      UI.snack('Ejemplo restaurado.');
    });
  }

  function runAudit() {
    var res = global.Audit.run(state);
    var bad = res.filter(function (r) { return !r.ok; });
    var body = UI.el('div', 'audit');
    res.forEach(function (r) {
      var row = UI.el('div', 'audit-row audit-' + (r.ok ? 'ok' : 'bad'));
      row.innerHTML = (r.ok ? UI.icon('check', 14) : UI.icon('x', 14)) +
        '<div><strong>' + UI.escapeHTML(r.name) + '</strong><span>' + UI.escapeHTML(r.detalle || '') + '</span></div>';
      body.appendChild(row);
    });
    UI.dialog({
      title: bad.length ? ('Auditoría — ' + bad.length + ' aviso(s)') : 'Auditoría correcta',
      body: body,
      actions: [{ label: 'Cerrar', kind: 'ghost' }]
    });
  }

  /* impresión */
  function printWeek() {
    var html = '<div class="print-doc"><h1>Plan de la semana</h1>' +
      '<p class="print-sub">' + state.settings.nombre + ' · nivel ' + M.LEVELS[state.settings.nivel].label + '</p>';
    var hasAny = false;
    M.DAY.forEach(function (d, i) {
      var ses = state.sesiones.filter(function (s) { return s.dia === i; })[0];
      html += '<h2>' + d + '</h2>';
      if (ses) {
        hasAny = true;
        html += '<ul>';
        ses.items.forEach(function (it) {
          var ex = M.findExercise(state, it.ejercicioId);
          if (ex) {
            html += '<li>' + UI.escapeHTML(ex.nombre) + ' — ' + (it.series || []).length + '×' +
              (ex.tipo === 'fuerza' ? '1-6' : ex.tipo === 'resistencia' ? '14-20' : '8-12') +
              ' · desc. ' + (it.descanso || 90) + 's</li>';
          }
        });
        html += '</ul>';
      } else {
        html += '<p class="print-empty">—</p>';
      }
    });
    html += '</div>';
    if (!hasAny) html = '<div class="print-doc"><h1>Plan de la semana</h1><p>No hay sesiones programadas.</p></div>';
    printToRoot(html);
  }

  function printDay() {
    var list = state.sesiones.filter(function (s) { return s.dia !== null; });
    if (!list.length) {
      list = state.sesiones;
    }
    var ses = list[0];
    if (!ses) { UI.snack('No hay sesiones para imprimir.', 'err'); return; }
    var html = '<div class="print-doc"><h1>Ficha de entrenamiento</h1>' +
      '<p class="print-sub">' + UI.escapeHTML(ses.nombre) + ' · ' +
      (ses.dia !== null ? M.DAY[ses.dia] : 'Sesión libre') + ' · ' + state.settings.nombre + '</p>';
    html += '<table class="print-table"><thead><tr><th>#</th><th>Ejercicio</th><th>Series</th><th>Reps</th><th>Desc.</th><th>Peso</th></tr></thead><tbody>';
    ses.items.forEach(function (it, ix) {
      var ex = M.findExercise(state, it.ejercicioId);
      if (!ex) return;
      var reps = (it.series || [])[0] ? (it.series[0].reps || '') : '';
      var peso = (it.series || [])[0] ? (it.series[0].peso || '') : '';
      html += '<tr><td>' + (ix + 1) + '</td><td>' + UI.escapeHTML(ex.nombre) + '</td><td>' + (it.series || []).length + '</td>' +
        '<td>' + reps + '</td><td>' + (it.descanso || 90) + 's</td><td>' + peso + '</td></tr>';
    });
    html += '</tbody></table></div>';
    printToRoot(html);
  }

  function printToRoot(html) {
    var root = document.getElementById('print-root');
    if (root) {
      root.innerHTML = html;
      document.body.classList.add('printing');
    }
    setTimeout(function () {
      window.print();
      document.body.classList.remove('printing');
    }, 60);
  }

  /* ---------- delegación global de acciones del Modo Gimnasio ---------- */

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    var act = el.dataset.act;
    if (act === 'g-exit') {
      gymActive = false;
      global.GymMode.stop();
      render();
    } else if (act === 'set-tick') {
      global.GymMode.tick(actions(), parseInt(el.dataset.ix, 10), parseInt(el.dataset.si, 10));
    } else if (act === 't-rest') {
      global.GymMode.startRest(parseInt(el.dataset.sec, 10), actions());
    } else if (act === 't-stop') {
      global.GymMode.stopRest();
    } else if (act === 'g-log') {
      global.GymMode.register(state, actions());
    }
  });

  global.App = {
    init: init,
    state: function () { return state; },
    actions: actions,
    goto: goto,
    render: render,
    persist: persist,
    normalize: normalize
  };
})(this);
