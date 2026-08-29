/* Helpers de interfaz: creación de DOM, iconos, diálogos, snackbar, impresión. */
(function (global) {
  'use strict';

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html !== undefined && html !== null) n.innerHTML = html;
    return n;
  }

  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function escapeHTML(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  var ICONS = {
    calendar: '<rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M8 2.5v4M16 2.5v4M3 9.5h18"/>',
    dumbbell: '<path d="M5 8h2v8H5zM17 8h2v8h-2zM7 9h10v6H7zM3 10.5h2v3H3zM19 10.5h2v3h-2z"/>',
    library: '<path d="M4 3.5h4.2A4 4 0 0 1 12 5v15.5a3 3 0 0 0-3-3H4z"/><path d="M20 3.5h-4.2A4 4 0 0 0 12 5v15.5a3 3 0 0 1 3-3H20z"/>',
    history: '<circle cx="12" cy="12" r="9.2"/><path d="M12 7v5l3.5 2"/>',
    cog: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>',
    play: '<path d="M7 4.5l12 7.5-12 7.5z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    plusc: '<circle cx="12" cy="12" r="9.2"/><path d="M12 7.8v8.4M7.8 12h8.4"/>',
    trash: '<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/><path d="M10 11v5M14 11v5"/>',
    edit: '<path d="M4 20l1-4.5L16.5 4a2.2 2.2 0 0 1 3.1 3.1L8.1 18.6 4 20z"/><path d="M14 6.5l3.5 3.5"/>',
    star: '<path d="M12 3.6l2.6 5.3 5.9.9-4.2 4.1 1 5.8L12 16.6 6.7 19.7l1-5.8L3.5 9.8l5.9-.9z"/>',
    starfill: '<path fill="currentColor" stroke="none" d="M12 3.6l2.6 5.3 5.9.9-4.2 4.1 1 5.8L12 16.6 6.7 19.7l1-5.8L3.5 9.8l5.9-.9z"/>',
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 5.5V4.5a2 2 0 0 0-2-2h-9a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h1"/>',
    move: '<path d="M12 3v18M3 12h18"/><path d="M8 7l-4.5 4.4a.7.7 0 0 0 0 1L8 17"/><path d="M16 7l4.5 4.4a.7.7 0 0 1 0 1L16 17"/>',
    check: '<path d="M4 12.5l5 5L20 6.5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    clock: '<circle cx="12" cy="12" r="9.2"/><path d="M12 7v5l3.5 2"/>',
    timer: '<circle cx="12" cy="12" r="9"/><path d="M12 12l4.5-4.5M9.5 3.5h5"/>',
    print: '<path d="M7 8V3.5h10V8"/><rect x="4" y="8" width="16" height="8" rx="2"/><path d="M7 13.5h10V20.5H7z"/>',
    dl: '<path d="M12 4v11M8 11l4 4 4-4"/><path d="M4 19.5h16"/>',
    ul: '<path d="M12 15V4M8 8l4-4 4 4"/><path d="M4 19.5h16"/>',
    grip: '<circle cx="9" cy="6" r="1.3"/><circle cx="15" cy="6" r="1.3"/><circle cx="9" cy="12" r="1.3"/><circle cx="15" cy="12" r="1.3"/><circle cx="9" cy="18" r="1.3"/><circle cx="15" cy="18" r="1.3"/>',
    left: '<path d="M15 5l-7 7 7 7"/>',
    right: '<path d="M9 5l7 7-7 7"/>',
    info: '<circle cx="12" cy="12" r="9.2"/><path d="M12 10.5V17M12 7.2v.4"/>',
    fire: '<path d="M12 21c-4.4 0-7.5-2.9-7.5-7.3C4.5 9 8 5.5 12 3c1.5 1.8 2.5 3.4 3 5 1-1 1.7-2 2-3.2 2.5 2.6 4 5.3 4 8C21 18 17.2 21 12 21z"/>',
    chart: '<path d="M4 20V4M4 20h16"/><path d="M8 16v-6M12 16V8M16 16v-3"/>',
    checkc: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16 9.5"/>'
  };

  function icon(name, size) {
    var s = size || 18;
    var p = ICONS[name] || '';
    return '<svg class="ic" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>';
  }

  function snack(msg, type) {
    var host = qs('#snackbar');
    if (!host) return;
    var wrap = document.createElement('div');
    wrap.className = 'snack ' + (type || '');
    wrap.innerHTML = '<span>' + escapeHTML(msg) + '</span>';
    host.appendChild(wrap);
    setTimeout(function () { wrap.classList.add('show'); }, 10);
    setTimeout(function () {
      wrap.classList.remove('show');
      setTimeout(function () { wrap.remove(); }, 400);
    }, 3200);
  }

  function dialog(opts) {
    var title = opts.title || '';
    var body = opts.body;
    var actions = opts.actions || [];
    var cur = qs('#modal-host');
    cur.innerHTML = '';
    var overlay = el('div', 'modal');
    var box = el('div', 'modal-box');
    var head = el('div', 'modal-head');
    head.appendChild(el('h3', null, escapeHTML(title)));
    var closeBtn = el('button', 'm-close', icon('x'));
    head.appendChild(closeBtn);
    box.appendChild(head);
    var content = el('div', 'modal-body');
    if (typeof body === 'string') content.innerHTML = body;
    else if (body) content.appendChild(body);
    box.appendChild(content);
    if (actions.length) {
      var foot = el('div', 'modal-foot');
      actions.forEach(function (a) {
        var b = el('button', 'btn ' + (a.kind || 'primary'), a.label);
        b.addEventListener('click', function () {
          overlay.remove();
          if (a.onClick) a.onClick();
        });
        foot.appendChild(b);
      });
      box.appendChild(foot);
    }
    overlay.appendChild(box);
    cur.appendChild(overlay);
    closeBtn.addEventListener('click', function () { overlay.remove(); });
    overlay.addEventListener('click', function (e) { if (e.target === overlay) overlay.remove(); });
    return overlay;
  }

  function confirm2(msg, okLabel) {
    return new Promise(function (resolve) {
      var body = el('p', '', escapeHTML(msg));
      dialog({
        title: 'Confirmar',
        body: body,
        actions: [
          { label: 'Cancelar', kind: 'ghost', onClick: function () { resolve(false); } },
          { label: okLabel || 'Aceptar', kind: 'danger', onClick: function () { resolve(true); } }
        ]
      });
    });
  }

  function download(filename, content, mime) {
    var blob = new Blob([content], { type: mime || 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 100);
  }

  global.UI = {
    el: el, qs: qs, qsa: qsa, icon: icon, snack: snack,
    dialog: dialog, confirm: confirm2, download: download, escapeHTML: escapeHTML,
    fmtKg: function (v) {
      var n = parseFloat(v);
      if (!isFinite(n) || n <= 0) return '—';
      return (n % 1 === 0 ? n.toFixed(0) : n.toFixed(1)) + ' kg';
    }
  };
})(this);