/* Vista Historial: cargas trabajadas, progresión y PRs por ejercicio. */
(function (global) {
  'use strict';

  var M = global.Model;
  var UI = global.UI;

  function marksFor(state, exId) {
    var marks = [];
    state.historial.forEach(function (h) {
      (h.items || []).forEach(function (it) {
        if (it.ejercicioId !== exId) return;
        (it.series || []).forEach(function (s) {
          if (s && s.peso > 0) {
            marks.push({ fecha: h.fecha, peso: s.peso, reps: s.reps || 0, rir: s.rir });
          }
        });
      });
    });
    return marks;
  }

  function bestMarks(state) {
    var byEx = {};
    state.ejercicios.forEach(function (e) {
      var ms = marksFor(state, e.id);
      var best = null, bestE1 = null;
      ms.forEach(function (m) {
        if (!best || m.peso > best.peso) best = m;
        var e1 = M.e1rm(m.peso, m.reps);
        if (!bestE1 || e1 > bestE1.e1) bestE1 = { peso: m.peso, reps: m.reps, e1: e1, fecha: m.fecha };
      });
      byEx[e.id] = { exercise: e, marks: ms.length, best: best, bestE1: bestE1 };
    });
    return byEx;
  }

  function render(host, state, actions) {
    var nivel = state.settings.nivel;
    var html = '<div class="lib-top"><div class="lib-head"><span>' + UI.icon('history', 22) + '</span>' +
      '<div><strong>Historial y progresión</strong><span class="sub">' + state.historial.length + ' entrenamientos registrados</span></div></div></div>';

    if (!state.historial.length) {
      html += '<div class="empty-state">' + UI.icon('chart', 40) + '<p>Completa un entrenamiento en Modo Gimnasio para registrar cargas.</p></div>';
      host.innerHTML = html;
      return;
    }

    /* resumen últimos 8 entrenamientos */
    html += '<h3 class="sec-t">Últimos entrenamientos</h3><div class="hist-list">';
    state.historial.slice(-8).reverse().forEach(function (h) {
      var sets = 0; h.items.forEach(function (it) { sets += (it.series || []).length; });
      html += '<div class="hist-row">' +
        '<span class="hist-date">' + UI.escapeHTML(h.fecha) + '</span>' +
        '<strong>' + UI.escapeHTML(h.sesionNombre || 'Sesión') + '</strong>' +
        '<span class="hist-sets">' + sets + ' series</span></div>';
    });
    html += '</div>';

    /* PRs */
    html += '<h3 class="sec-t">Récords por ejercicio</h3>';
    var bests = bestMarks(state);
    var has = Object.keys(bests).filter(function (k) { return bests[k].best; });
    if (!has.length) {
      html += '<div class="empty-state small">Aún no hay récords con peso registrado.</div>';
    } else {
      html += '<div class="pr-grid">';
      has.forEach(function (k) {
        var b = bests[k];
        var bw = b.best.peso;
        var e1 = b.bestE1 ? b.bestE1.e1.toFixed(0) : '—';
        html += '<div class="pr-card">' +
          '<div class="pr-name">' + UI.escapeHTML(b.exercise.nombre) + '</div>' +
          '<div class="pr-val">' + bw + ' kg <span>x' + b.best.reps + '</span></div>' +
          '<div class="pr-sub">1RM est. ' + e1 + ' kg · ' + UI.escapeHTML(b.best.fecha || '') + '</div>' +
          '<div class="pr-next">Siguiente: ' + UI.fmtKg(M.suggestedLoad(marksFor(state, b.exercise.id))) + '</div>' +
          '</div>';
      });
      html += '</div>';
    }

    host.innerHTML = html;
  }

  global.HistoryView = { render: render, marksFor: marksFor, bestMarks: bestMarks };
})(this);