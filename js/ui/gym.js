/* Modo Gimnasio: pantalla de entrenamiento en vivo con temporizador de
   descansos y checklist de series completadas. Logra registrar el histórico. */
(function (global) {
  'use strict';

  var M = global.Model;
  var UI = global.UI;

  var current = null; /* { state, session, timer, index } */

  function start(state, session, actions) {
    current = { state: state, session: session, timer: null, rest: 0, running: false, actions: actions };
    /* Si la sesión no tiene historial en vivo, creamos estructura */
    if (!session._live) session._live = {};
    render(actions);
  }

  function totalSets(session) {
    var n = 0;
    (session.items || []).forEach(function (it) { n += (it.series || []).length; });
    return n;
  }

  function doneCount(session) {
    var n = 0;
    (session.items || []).forEach(function (it) {
      (it.series || []).forEach(function (s) { if (s.hecho) n++; });
    });
    return n;
  }

  function stop() {
    if (current && current.timer) clearInterval(current.timer);
    current = null;
  }

  function render(actions) {
    if (!current) return;
    var host = UI.qs('#view');
    if (!host) return;
    var session = current.session;
    var done = doneCount(session);
    var total = totalSets(session);

    var html = '<div class="gym-wrap">' +
      '<div class="gym-top">' +
      '<button class="btn ghost sm" data-act="g-exit">' + UI.icon('left', 16) + ' Salir</button>' +
      '<strong>' + UI.escapeHTML(session.nombre) + '</strong>' +
      '<span class="gym-prog">' + done + '/' + total + '</span></div>';

    html += '<div class="gym-timer" id="gym-timer">' + (current.running ? '—' : '00:00') + '</div>';
    html += '<div class="gym-rest-row">' +
      '<button class="btn ghost sm" data-act="t-rest" data-sec="45">45"</button>' +
      '<button class="btn ghost sm" data-act="t-rest" data-sec="60">60"</button>' +
      '<button class="btn ghost sm" data-act="t-rest" data-sec="90">90"</button>' +
      '<button class="btn ghost sm" data-act="t-rest" data-sec="120">120"</button>' +
      '<button class="btn ghost sm" data-act="t-stop">Detener</button>' +
      '</div>';

    html += '<div class="gym-list">';
    (session.items || []).forEach(function (it, ix) {
      var ex = M.findExercise(current.state, it.ejercicioId);
      if (!ex) return;
      html += '<div class="gym-ex">' +
        '<div class="gym-ex-h">' + UI.escapeHTML(ex.nombre) + '</div>';
      (it.series || []).forEach(function (s, si) {
        html += '<button class="gym-set' + (s.hecho ? ' done' : '') + '" data-act="set-tick" data-ix="' + ix + '" data-si="' + si + '">' +
          (s.hecho ? UI.icon('check', 18) : 'S' + (si + 1)) +
          '<span class="gym-set-info">' + (s.reps || '—') + ' x ' + (s.peso ? s.peso + 'kg' : 'libre') + '</span>' +
          '</button>';
      });
      html += '</div>';
    });
    html += '</div>';

    if (done === total && total > 0) {
      html += '<div class="gym-done-banner">' + UI.icon('checkc', 22) + ' ¡Entrenamiento completado!</div>';
    }

    html += '<button class="btn primary block" data-act="g-log">' + UI.icon('save', 16) + ' Registrar en histórico</button>';
    html += '</div>';

    host.innerHTML = html;
    if (done === total && total > 0) actions.notifyCompleto();
  }

  /* Llamado por el evento: marcar serie */
  function tick(actions, ix, si) {
    if (!current) return;
    var s = current.session.items[ix].series[si];
    if (s) {
      s.hecho = !s.hecho;
      if (s.hecho) {
        /* Empezamos descanso por defecto 90s o el descanso del ítem */
        var restSec = current.session.items[ix].descanso || 90;
        startTimer(restSec, actions);
      } else {
        stopTimer();
      }
      render(actions);
    }
  }

  function startTimer(sec, actions) {
    if (current.timer) clearInterval(current.timer);
    current.rest = sec;
    current.running = true;
    var display = function () {
      var el = UI.qs('#gym-timer');
      if (el) {
        var m = Math.floor(current.rest / 60), s = current.rest % 60;
        el.textContent = (m < 10 ? '0' + m : m) + ':' + (s < 10 ? '0' + s : s);
      }
    };
    display();
    current.timer = setInterval(function () {
      current.rest--;
      if (current.rest <= 0) {
        stopTimer();
        var el2 = UI.qs('#gym-timer');
        if (el2) el2.textContent = 'Listo';
        vibrate();
      } else {
        display();
      }
    }, 1000);
  }

  function stopTimer() {
    if (current && current.timer) clearInterval(current.timer);
    if (current) { current.timer = null; current.running = false; current.rest = 0; }
  }

  function vibrate() {
    if (navigator.vibrate) navigator.vibrate([200, 80, 200]);
  }

  function register(state, actions) {
    if (!current) return;
    var session = current.session;    var entry = {
      id: M.uid(),
      fecha: M.toDateStr(new Date()),
      sesionId: session.id,
      sesionNombre: session.nombre,
      items: []
    };
    (session.items || []).forEach(function (it) {
      var ex = M.findExercise(state, it.ejercicioId);
      var marcadas = (it.series || []).filter(function (s) { return s.hecho; });
      if (!marcadas.length || !ex) return;
      entry.items.push({
        ejercicioId: ex.id,
        ejercicioNombre: ex.nombre,
        musculo: ex.musculo,
        series: marcadas.map(function (s) { return { reps: s.reps || 0, peso: s.peso || 0, rir: s.rir }; })
      });
    });
    if (entry.items.length) {
      state.historial.push(entry);
      actions.persist();
      UI.snack('Entrenamiento registrado en el histórico.');
      stop();
      actions.goto('history');
    } else {
      UI.snack('Marca al menos una serie antes de registrar.', 'err');
    }
  }

  global.GymMode = {
    start: start, stop: stop, render: render, tick: tick,
    startRest: startTimer, stopRest: stopTimer, register: register,
    doneCount: doneCount, totalSets: totalSets, isActive: function () { return !!current; }
  };
})(this);