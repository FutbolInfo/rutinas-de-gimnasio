/* Vista Configuración: perfil, nivel, unidad, importar/exportar, auditoría. */
(function (global) {
  'use strict';

  var M = global.Model;
  var UI = global.UI;

  function render(host, state, actions) {
    var s = state.settings;
    var html = '<div class="lib-top"><div class="lib-head"><span>' + UI.icon('cog', 22) + '</span>' +
      '<div><strong>Configuración</strong></div></div></div>';

    html += '<div class="cfg-card">' +
      '<label>Nombre del deportista' +
      '<input id="cfg-name" class="input" value="' + UI.escapeHTML(s.nombre) + '"></label>' +
      '<label>Nivel de entrenamiento' +
      '<select id="cfg-nivel" class="input">' +
      Object.keys(M.LEVELS).map(function (k) {
        return '<option value="' + k + '"' + (s.nivel === k ? ' selected' : '') + '>' + M.LEVELS[k].label + '</option>';
      }).join('') + '</select></label>' +
      '<label>Unidad de peso' +
      '<select id="cfg-unidad" class="input">' +
      '<option value="kg"' + (s.unidad === 'kg' ? ' selected' : '') + '>Kilogramos</option>' +
      '<option value="lb"' + (s.unidad === 'lb' ? ' selected' : '') + '>Libras</option>' +
      '</select></label>' +
      '<p class="hint">El volumen objetivo de cada grupo muscular se ajusta automáticamente al nivel (series semanales).</p>' +
      '</div>';

    html += '<div class="cfg-card">' +
      '<div class="cfg-title">' + UI.icon('dl', 18) + ' Datos</div>' +
      '<div class="cfg-actions">' +
      '<button class="btn ghost" data-act="cfg-export">' + UI.icon('dl', 16) + ' Exportar JSON</button>' +
      '<button class="btn ghost" data-act="cfg-import">' + UI.icon('ul', 16) + ' Importar JSON</button>' +
      '<button class="btn ghost" data-act="cfg-reset">' + UI.icon('trash', 16) + ' Restablecer ejemplo</button>' +
      '<button class="btn ghost" data-act="cfg-audit">' + UI.icon('checkc', 16) + ' Auditoría</button>' +
      '</div><p class="backup-note"><strong>Consejo:</strong> exporta una copia de seguridad antes de cambiar de navegador o borrar sus datos. Tus rutinas se guardan sólo en este dispositivo.</p></div>';

    html += '<div class="cfg-card">' +
      '<div class="cfg-title">' + UI.icon('print', 18) + ' Impresión</div>' +
      '<div class="cfg-actions">' +
      '<button class="btn ghost" data-act="cfg-print-week">' + UI.icon('print', 16) + ' Imprimir semana</button>' +
      '<button class="btn ghost" data-act="cfg-print-day">' + UI.icon('print', 16) + ' Imprimir ficha del día</button>' +
      '</div></div>';

    host.innerHTML = html;
    bind(host, actions);
  }

  function bind(host, actions) {
    host.addEventListener('click', function (e) {
      var el = e.target.closest ? e.target.closest('[data-act]') : null;
      if (!el) return;
      var act = el.dataset.act;
      if (act === 'cfg-export') actions.exportData();
      else if (act === 'cfg-import') actions.importData();
      else if (act === 'cfg-reset') actions.resetData();
      else if (act === 'cfg-audit') actions.runAudit();
      else if (act === 'cfg-print-week') actions.printWeek();
      else if (act === 'cfg-print-day') actions.printDay();
    });
    host.addEventListener('input', function (e) {
      var id = e.target.id;
      if (id === 'cfg-name') actions.setName(e.target.value);
      else if (id === 'cfg-nivel') actions.setLevel(e.target.value);
      else if (id === 'cfg-unidad') actions.setUnit(e.target.value);
    });
  }

  global.ConfigView = { render: render };
})(this);
