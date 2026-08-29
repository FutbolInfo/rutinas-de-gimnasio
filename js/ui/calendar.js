/* Vista Semana: calendario de entrenamiento, volumen por grupo y gestión
   de sesiones (asignar, mover, duplicar). */
(function (global) {
  'use strict';

  var M = global.Model;
  var UI = global.UI;

  function currentWeek(state) {
    var ws = state.settings.inicioSemana;
    return ws;
  }

  function dayDate(state, idx) {
    return M.toDateStr(M.addDays(M.parseDate(currentWeek(state)), idx));
  }

  function render(host, state, actions) {
    var nivel = state.settings.nivel;
    var vol = M.weeklyVolume(state, state.sesiones.filter(function (s) {
      return s.dia !== null;
    }));
    var targetKey = M.LEVELS[nivel] ? nivel : 'intermedio';

    var html = '<div class="week-header">' +
      '<div class="week-title"><span>' + UI.icon('calendar', 20) + '</span>' +
      '<div><strong>Semana de entrenamiento</strong>' +
      '<span class="sub">' + weekLabel(state) + ' · nivel ' + M.LEVELS[targetKey].label + '</span></div></div>' +
      '<div class="week-nav">' +
      '<button class="btn ghost sm" data-act="w-prev" aria-label="Semana anterior" title="Semana anterior">' + UI.icon('left', 16) + '</button>' +
      '<button class="btn ghost sm" data-act="w-this">Hoy</button>' +
      '<button class="btn ghost sm" data-act="w-next" aria-label="Semana siguiente" title="Semana siguiente">' + UI.icon('right', 16) + '</button>' +
      '</div></div>';

    var tracked = 0, onTarget = 0;
    M.MUSCLES.forEach(function (m) {
      var amount = vol[m.id] || 0;
      var target = M.volumeTarget(m.id, targetKey);
      if (amount > 0) {
        tracked++;
        if (amount >= target[0] && amount <= target[1]) onTarget++;
      }
    });
    html += '<div class="volume-summary">' +
      (tracked ? onTarget + ' de ' + tracked + ' grupos entrenados dentro del objetivo' : 'Aún no hay grupos programados esta semana') +
      '</div><div class="vol-bar">';
    M.MUSCLES.forEach(function (m) {
      var sets = vol[m.id] || 0;
      var tgt = M.volumeTarget(m.id, targetKey);
      var cls = sets === 0 ? 'empty' : (sets < tgt[0] ? 'low' : (sets > tgt[1] ? 'high' : 'ok'));
      html += '<div class="vol-chip ' + cls + '" aria-label="' + m.label + ': ' + sets + ' series; objetivo ' + tgt[0] + ' a ' + tgt[1] + '" title="' + m.label + ': ' + sets + ' series (objetivo ' + tgt[0] + '-' + tgt[1] + ')">' +
        '<span class="vl">' + m.label.slice(0, 4) + '</span><span class="vs">' + sets + '</span></div>';
    });
    html += '</div>';

    html += '<div class="week-grid">';
    for (var i = 0; i < 7; i++) {
      var ses = state.sesiones.filter(function (s) { return s.dia === i; })[0];
      var dateStr = dayDate(state, i);
      var today = dateStr === M.toDateStr(new Date());
      html += '<div class="day-col' + (today ? ' today' : '') + '" data-day="' + i + '">' +
        '<div class="day-head"><span class="dn">' + M.DAY[i] + '</span>' +
        '<span class="dd">' + M.toDateStr(M.parseDate(dateStr)).slice(5) + '</span></div>';
      if (ses) {
        var muslabs = (ses.musculos || []).map(function (x) { return M.muscleLabel(x); }).join(' · ');
        html += '<div class="session-card" data-act="s-open" data-sid="' + ses.id + '" draggable="true">' +
          '<div class="sc-title"><span class="sc-grip" title="Arrastra a otro día">' + UI.icon('grip', 14) + '</span>' + UI.escapeHTML(ses.nombre) + '</div>' +
          '<div class="sc-meta">' + UI.escapeHTML(muslabs) + '</div>' +
          '<div class="sc-actions">' +
          '<button class="mini" data-act="s-gym" data-sid="' + ses.id + '" aria-label="Entrenar ' + UI.escapeHTML(ses.nombre) + '" title="Entrenar">' + UI.icon('play', 16) + '</button>' +
          '<button class="mini" data-act="s-menu" data-sid="' + ses.id + '" aria-label="Opciones de ' + UI.escapeHTML(ses.nombre) + '" title="Opciones">' + UI.icon('grip', 16) + '</button>' +
          '</div></div>';
      } else {
        html += '<div class="empty-day" data-act="s-new" data-day="' + i + '">' + UI.icon('plusc', 26) + '<span>Crear sesión</span></div>';
      }
      html += '</div>';
    }
    html += '</div>';

    html += '<div class="week-foot">' +
      '<button class="btn ghost sm" data-act="w-template">' + UI.icon('library', 16) + ' Añadir plantilla de la semana</button>' +
      '<button class="btn ghost sm" data-act="w-clear">' + UI.icon('trash', 16) + ' Vaciar semana</button>' +
      '</div>';

    host.innerHTML = html;
    bind(host, actions);
  }

  function weekLabel(state) {
    var a = M.parseDate(currentWeek(state));
    var b = M.addDays(a, 6);
    var f = { day: 'numeric', month: 'short' };
    return a.toLocaleDateString('es-ES', f) + ' – ' + b.toLocaleDateString('es-ES', Object.assign({ year: 'numeric' }, f));
  }

  function bind(host, actions) {
    host.addEventListener('click', function (e) {
      var el = e.target.closest ? e.target.closest('[data-act]') : null;
      if (!el) return;
      var act = el.dataset.act;
      var sid = el.dataset.sid;
      var day = el.dataset.day;
      if (act === 'w-prev') actions.navWeek(-7);
      else if (act === 'w-next') actions.navWeek(7);
      else if (act === 'w-this') actions.navThis();
      else if (act === 's-new') actions.newSessionOnDay(parseInt(day, 10));
      else if (act === 's-open') actions.openSession(sid);
      else if (act === 's-gym') actions.gymSession(sid);
      else if (act === 's-menu') actions.sessionMenu(sid);
      else if (act === 'w-template') actions.addTemplate();
      else if (act === 'w-clear') actions.clearWeek();
    });

    /* ---- drag & drop: mover sesión entre días ---- */
    var dragSid = null;

    function dayColFrom(e) {
      return e.target && e.target.closest ? e.target.closest('.day-col') : null;
    }

    host.addEventListener('dragstart', function (e) {
      var card = e.target.closest ? e.target.closest('.session-card') : null;
      if (!card) return;
      dragSid = card.getAttribute('data-sid');
      card.classList.add('dragging');
      try { e.dataTransfer.setData('text/plain', dragSid); } catch (err) {}
    });

    host.addEventListener('dragover', function (e) {
      var col = dayColFrom(e);
      if (!col) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      clearDropTargets(host);
      col.classList.add('drop-target');
    });

    host.addEventListener('dragleave', function (e) {
      var col = dayColFrom(e);
      if (col) col.classList.remove('drop-target');
    });

    host.addEventListener('drop', function (e) {
      var col = dayColFrom(e);
      if (!col || !dragSid) return;
      e.preventDefault();
      var day = parseInt(col.getAttribute('data-day'), 10);
      if (isNaN(day)) return;
      actions.dropSession(dragSid, day);
      clearDropTargets(host);
    });

    host.addEventListener('dragend', function () {
      clearDropTargets(host);
      dragSid = null;
    });
  }

  function clearDropTargets(host) {
    var cols = host.querySelectorAll('.drop-target');
    for (var i = 0; i < cols.length; i++) cols[i].classList.remove('drop-target');
    var cards = host.querySelectorAll('.session-card.dragging');
    for (var j = 0; j < cards.length; j++) cards[j].classList.remove('dragging');
  }

  global.CalendarView = { render: render, dayDate: dayDate };
})(this);
