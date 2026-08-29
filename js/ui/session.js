/* Vista Sesión: ficha interactiva del día con ejercicios, series, descanso,
   peso objetivo y escalado automático por nivel del usuario. */
(function (global) {
  'use strict';

  var M = global.Model;
  var UI = global.UI;

  function sessionById(state, id) {
    var s = null;
    state.sesiones.forEach(function (x) { if (x.id === id) s = x; });
    return s;
  }

  /* Render de la sesión (inline en la vista principal o en diálogo). */
  function renderSessionCard(state, ses, actions) {
    var vol = M.sessionVolume(state, ses);
    var html = '<div class="session-view" data-sid="' + ses.id + '">' +
      '<div class="sv-head">' +
      '<div class="sv-title"><input class="input sv-name" data-r="name" value="' + UI.escapeHTML(ses.nombre) + '">' +
      '<button class="star' + (ses.favorito ? ' on' : '') + '" data-act="sv-fav">' + UI.icon(ses.favorito ? 'starfill' : 'star', 18) + '</button></div>' +
      '<div class="sv-sub">' + (ses.dia !== null ? M.DAY[ses.dia] : 'Sesión libre') + ' · ' +
      Object.keys(vol).map(function (k) { return M.muscleLabel(k) + ' ' + vol[k] + 's'; }).join(' · ') + '</div>' +
      (ses.nota ? '<div class="sv-note">' + UI.escapeHTML(ses.nota) + '</div>' : '') +
      '</div>';

    (ses.items || []).forEach(function (it, ix) {
      var ex = M.findExercise(state, it.ejercicioId);
      if (!ex) return;
      var type = M.TYPES[ex.tipo] || M.TYPES.hipertrofia;
      var recommended = recommendedOneSet(ex, state.settings.nivel);
      html += '<div class="sv-item" data-item="' + ix + '">' +
        '<div class="sv-item-head"><span class="sv-ix">' + (ix + 1) + '</span>' +
        '<strong>' + UI.escapeHTML(ex.nombre) + '</strong>' +
        '<button class="mini" data-act="it-move" data-ix="' + ix + '" title="Mover">' + UI.icon('move', 14) + '</button>' +
        '<button class="mini" data-act="it-del" data-ix="' + ix + '" title="Quitar">' + UI.icon('x', 14) + '</button></div>' +
        '<div class="sv-meta">' + M.muscleLabel(ex.musculo) + ' · ' + (M.TYPES[ex.tipo] ? M.TYPES[ex.tipo].label : '') + ' · descanso ' +
        '<input class="input inline w70" type="number" data-r="rest" data-ix="' + ix + '" value="' + (it.descanso || 90) + '" min="0" max="600" step="5">s</div>';

      html += '<div class="sv-sets">';
      (it.series || []).forEach(function (st, si) {
        html += '<div class="sv-set">' +
          '<div class="sv-set-h"><span>Serie ' + (si + 1) + '</span></div>' +
          '<input class="input inline w60" type="number" data-r="reps" data-ix="' + ix + '" data-si="' + si + '" value="' + (st.reps || '') + '" min="1" placeholder="reps">' +
          '<input class="input inline w70" type="number" data-r="peso" data-ix="' + ix + '" data-si="' + si + '" value="' + (Number(st.peso) || '') + '" min="0" step="0.5" placeholder="kg">' +
          '<input class="input inline w50" type="number" data-r="rir" data-ix="' + ix + '" data-si="' + si + '" value="' + (st.rir === undefined ? recommended.rir : st.rir) + '" min="0" max="5">' +
          '</div>';
      });
      html += '</div>';

      html += '<div class="sv-hint">• Objetivo por serie: ' + type.repsMin + '-' + type.repsMax + ' rep. · RIR ~' + recommended.rir +
        ' · peso anterior: ' + (lastPeso(state, ex.id) || '—') + '</div>';
      html += '</div>';
    });

    html += '<div class="sv-actions">' +
      '<button class="btn ghost sm" data-act="it-add">' + UI.icon('plus', 16) + ' Añadir ejercicio</button>' +
      '<button class="btn primary sm" data-act="sv-save">Guardar sesión</button>' +
      '</div></div>';
    return html;
  }

  function lastPeso(state, exId) {
    var best = null;
    state.historial.forEach(function (h) {
      (h.items || []).forEach(function (it) {
        if (it.ejercicioId !== exId) return;
        (it.series || []).forEach(function (s) {
          if (s && s.peso > 0 && (!best || s.peso > best)) best = s.peso;
        });
      });
    });
    return best;
  }

  function recommendedOneSet(ex, nivel) {
    var factor = M.LEVELS[nivel] ? M.LEVELS[nivel].mult : 1;
    var base = M.TYPES[ex.tipo] || M.TYPES.hipertrofia;
    var n = M.defaultSetsFor(ex.tipo, ex.dificultad);
    return { sets: Math.max(1, Math.round(n * factor)), rir: (M.LEVELS[nivel] ? M.LEVELS[nivel].rir : 1) };
  }

  function saveFromDom(state, ses, host) {
    /* rescribir nombre */
    var nameInput = host.querySelector('[data-r="name"]');
    if (nameInput) ses.nombre = nameInput.value.trim() || ses.nombre;
    host.querySelectorAll('[data-r="rest"]').forEach(function (inp) {
      var ix = parseInt(inp.dataset.ix, 10);
      if (ses.items[ix]) ses.items[ix].descanso = clampNum(inp.value, 0, 600);
    });
    host.querySelectorAll('[data-r="reps"]').forEach(function (inp) {
      var ix = parseInt(inp.dataset.ix, 10);
      var si = parseInt(inp.dataset.si, 10);
      if (ses.items[ix] && ses.items[ix].series[si]) {
        ses.items[ix].series[si].reps = clampNum(inp.value, 1, 200);
      }
    });
    host.querySelectorAll('[data-r="peso"]').forEach(function (inp) {
      var ix = parseInt(inp.dataset.ix, 10);
      var si = parseInt(inp.dataset.si, 10);
      if (ses.items[ix] && ses.items[ix].series[si]) {
        var v = parseFloat(inp.value);
        ses.items[ix].series[si].peso = isNaN(v) || v < 0 ? 0 : v;
      }
    });
    return ses;
  }

  function clampNum(v, lo, hi) {
    var n = parseFloat(v);
    if (isNaN(n)) return lo;
    return Math.max(lo, Math.min(hi, n));
  }

  global.SessionView = { renderCard: renderSessionCard, sessionById: sessionById, save: saveFromDom };
})(this);