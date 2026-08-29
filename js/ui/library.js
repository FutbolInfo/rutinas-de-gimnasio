/* Vista Biblioteca: ejercicios con filtros, favoritos, crear/editar ejercicio. */
(function (global) {
  'use strict';

  var M = global.Model;
  var UI = global.UI;

  var filter = { q: '', musculo: '', eq: '', dif: '', tipo: '', fav: false };

  function filterExercises(state) {
    return state.ejercicios.filter(function (e) {
      if (filter.q && e.nombre.toLowerCase().indexOf(filter.q.toLowerCase()) === -1) return false;
      if (filter.musculo && e.musculo !== filter.musculo) return false;
      if (filter.eq && (e.equipamiento || []).indexOf(filter.eq) === -1) return false;
      if (filter.dif && String(e.dificultad) !== String(filter.dif)) return false;
      if (filter.tipo && e.tipo !== filter.tipo) return false;
      if (filter.fav && !e.favorito) return false;
      return true;
    });
  }

  function render(host, state, actions) {
    var html = '<div class="lib-top">' +
      '<div class="lib-head"><span>' + UI.icon('dumbbell', 22) + '</span>' +
      '<div><strong>Biblioteca de ejercicios</strong><span class="sub">' + state.ejercicios.length + ' ejercicios</span></div></div>' +
      '<button class="btn primary sm" data-act="ex-new">' + UI.icon('plus', 16) + ' Nuevo</button>' +
      '</div>';

    html += '<div class="filters">' +
      '<input id="f-q" class="input" placeholder="Buscar…" value="' + UI.escapeHTML(filter.q) + '">' +
      '<select id="f-mus" class="input"><option value="">Todos los músculos</option>' +
      M.MUSCLES.map(function (m) {
        return '<option value="' + m.id + '"' + (filter.musculo === m.id ? ' selected' : '') + '>' + m.label + '</option>';
      }).join('') + '</select>' +
      '<select id="f-eq" class="input"><option value="">Equipamiento</option>' +
      M.EQUIPMENT.map(function (e) {
        return '<option value="' + e.id + '"' + (filter.eq === e.id ? ' selected' : '') + '>' + e.label + '</option>';
      }).join('') + '</select>' +
      '<select id="f-dif" class="input"><option value="">Dificultad</option>' +
      [1, 2, 3].map(function (d) {
        return '<option value="' + d + '"' + (filter.dif === String(d) ? ' selected' : '') + '>' + M.DIFF[d] + '</option>';
      }).join('') + '</select>' +
      '<select id="f-tipo" class="input"><option value="">Tipo</option>' +
      Object.keys(M.TYPES).map(function (t) {
        return '<option value="' + t + '"' + (filter.tipo === t ? ' selected' : '') + '>' + M.TYPES[t].label + '</option>';
      }).join('') + '</select>' +
      '<label class="check-inline"><input type="checkbox" id="f-fav"' + (filter.fav ? ' checked' : '') + '> Favoritos</label>' +
      '</div>';

    var list = filterExercises(state);
    if (!list.length) {
      html += '<div class="empty-state">' + UI.icon('dumbbell', 40) + '<p>Sin ejercicios con ese filtro.</p></div>';
    } else {
      html += '<div class="lib-grid">';
      list.forEach(function (e) {
        html += '<div class="ex-card" draggable="true" data-exid="' + e.id + '">' +
          '<div class="ex-name">' + UI.escapeHTML(e.nombre) +
          '<button class="star' + (e.favorito ? ' on' : '') + '" data-act="ex-fav" data-exid="' + e.id + '">' +
          UI.icon(e.favorito ? 'starfill' : 'star', 16) + '</button></div>' +
          '<div class="ex-tags">' +
          '<span class="tag">' + M.muscleLabel(e.musculo) + '</span>' +
          '<span class="tag">' + M.DIFF[e.dificultad] + '</span>' +
          '<span class="tag">' + (M.TYPES[e.tipo] ? M.TYPES[e.tipo].label : e.tipo) + '</span>' +
          '</div>' +
          '<div class="ex-eq">' + (e.equipamiento || []).map(function (x) {
            var found = null;
            M.EQUIPMENT.forEach(function (q) { if (q.id === x) found = q; });
            return '<span>' + UI.escapeHTML(found ? found.label : x) + '</span>';
          }).join('') + '</div>' +
          '<div class="ex-actions">' +
          '<button class="mini" data-act="ex-view" data-exid="' + e.id + '">Ver</button>' +
          '<button class="mini" data-act="ex-add" data-exid="' + e.id + '">' + UI.icon('plusc', 15) + ' Añadir</button>' +
          '</div></div>';
      });
      html += '</div>';
    }

    host.innerHTML = html;
    bind(host, actions);
  }

  function bind(host, actions) {
    host.addEventListener('click', function (e) {
      var el = e.target.closest ? e.target.closest('[data-act]') : null;
      if (!el) return;
      var act = el.dataset.act;
      var id = el.dataset.exid;
      if (act === 'ex-new') actions.newExercise();
      else if (act === 'ex-fav') actions.toggleFav(id);
      else if (act === 'ex-view') actions.viewExercise(id);
      else if (act === 'ex-add') actions.addExerciseToSession(id);
    });
    host.addEventListener('input', function (e) {
      var id = e.target.id;
      if (id === 'f-q') { filter.q = e.target.value; actions.refresh(); }
      else if (id === 'f-mus') { filter.musculo = e.target.value; actions.refresh(); }
      else if (id === 'f-eq') { filter.eq = e.target.value; actions.refresh(); }
      else if (id === 'f-dif') { filter.dif = e.target.value; actions.refresh(); }
      else if (id === 'f-tipo') { filter.tipo = e.target.value; actions.refresh(); }
    });
    host.addEventListener('change', function (e) {
      if (e.target.id === 'f-fav') { filter.fav = e.target.checked; actions.refresh(); }
    });
  }

  /* Editor de ejercicio (crear/editar). Devuelve formulario en diálogo. */
  function exerciseForm(exercise) {
    var e = exercise || M.newExercise({});
    var body = UI.el('div', 'qa-form');
    body.innerHTML =
      '<label>Nombre' +
      '<input id="ee-name" class="input" value="' + UI.escapeHTML(e.nombre) + '"></label>' +
      '<label>Grupo muscular principal' +
      '<select id="ee-mus" class="input">' +
      M.MUSCLES.map(function (m) {
        return '<option value="' + m.id + '"' + (e.musculo === m.id ? ' selected' : '') + '>' + m.label + '</option>';
      }).join('') + '</select></label>' +
      '<label>Tipo de entrenamiento' +
      '<select id="ee-tipo" class="input">' +
      Object.keys(M.TYPES).map(function (t) {
        return '<option value="' + t + '"' + (e.tipo === t ? ' selected' : '') + '>' + M.TYPES[t].label + '</option>';
      }).join('') + '</select></label>' +
      '<label>Dificultad' +
      '<select id="ee-dif" class="input">' +
      [1, 2, 3].map(function (d) {
        return '<option value="' + d + '"' + (e.dificultad === d ? ' selected' : '') + '>' + M.DIFF[d] + '</option>';
      }).join('') + '</select></label>' +
      '<label>Patrón de movimiento' +
      '<select id="ee-patron" class="input">' +
      Object.keys(M.PATTERNS).map(function (p) {
        return '<option value="' + p + '"' + (e.patron === p ? ' selected' : '') + '>' + M.PATTERNS[p] + '</option>';
      }).join('') + '</select></label>' +
      '<label>Equipamiento necesario' +
      '<select id="ee-eq" class="input" multiple size="3">' +
      M.EQUIPMENT.map(function (q) {
        var sel = (e.equipamiento || []).indexOf(q.id) !== -1 ? ' selected' : '';
        return '<option value="' + q.id + '"' + sel + '>' + q.label + '</option>';
      }).join('') + '</select></label>' +
      '<label>Guía de ejecución' +
      '<textarea id="ee-guia" class="input" rows="3">' + UI.escapeHTML(e.guia) + '</textarea></label>' +
      '<label>Notas técnicas / variantes' +
      '<textarea id="ee-tec" class="input" rows="2">' + UI.escapeHTML(e.tecnicas) + '</textarea></label>';
    return body;
  }

  function collectForm(editing) {
    var g = function (id) { return UI.qs('#' + id).value; };
    var eqs = UI.qsa('#ee-eq option').filter(function (o) { return o.selected; }).map(function (o) { return o.value; });
    return {
      id: editing ? editing.id : M.uid(),
      nombre: UI.qs('#ee-name').value.trim(),
      musculo: g('ee-mus'),
      tipo: g('ee-tipo'),
      dificultad: parseInt(g('ee-dif'), 10),
      patron: g('ee-patron'),
      equipamiento: eqs,
      guia: UI.qs('#ee-guia').value.trim(),
      tecnicas: UI.qs('#ee-tec').value.trim(),
      favorito: editing ? !!editing.favorito : false,
      personalizado: true
    };
  }

  global.LibraryView = { render: render, filterExercises: filterExercises, exerciseForm: exerciseForm, collectForm: collectForm };
})(this);