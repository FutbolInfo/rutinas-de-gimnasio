/* Persistencia local IndexedDB + importación/exportación JSON validado. */
(function (global) {
  'use strict';

  var DB_NAME = 'rutinas-gimnasio-db';
  var DB_VERSION = 1;
  var STORE = 'app';
  var KEY = 'state';

  var dbPromise = null;

  function open() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve, reject) {
      var req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = function (e) {
        var db = e.target.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
    return dbPromise;
  }

  function save(state) {
    return open().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).put(state, KEY);
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { reject(tx.error); };
      });
    });
  }

  function load() {
    return open().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, 'readonly');
        var req = tx.objectStore(STORE).get(KEY);
        req.onsuccess = function () { resolve(req.result || null); };
        req.onerror = function () { reject(req.error); };
      });
    });
  }

  function clear() {
    return open().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).clear();
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { reject(tx.error); };
      });
    });
  }

  function exportJSON(state) {
    return JSON.stringify(state, null, 2);
  }

  function isValidState(data) {
    if (!data || typeof data !== 'object') return false;
    if (typeof data.version !== 'number') return false;
    if (!data.settings || typeof data.settings !== 'object') return false;
    if (!Array.isArray(data.ejercicios)) return false;
    if (!Array.isArray(data.sesiones)) return false;
    if (!Array.isArray(data.plantillas)) return false;
    if (!Array.isArray(data.historial)) return false;
    return true;
  }

  function importJSON(text) {
    var data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      return { ok: false, error: 'El archivo no es JSON válido.' };
    }
    if (!data || typeof data !== 'object') {
      return { ok: false, error: 'El JSON debe contener un objeto.' };
    }
    if (!isValidState(data)) {
      return { ok: false, error: 'Faltan campos obligatorios (settings, ejercicios, sesiones, plantillas, historial).' };
    }
    if (typeof data.settings.nivel !== 'string' ||
        !(data.settings.nivel in global.Model.LEVELS)) {
      data.settings.nivel = 'intermedio';
    }
    if (typeof data.settings.inicioSemana !== 'string') data.settings.inicioSemana = global.Model.nowWeekStart();
    data.version = 1;
    data.meta = data.meta || { createdAt: new Date().toISOString() };
    return { ok: true, data: data };
  }

  global.Store = {
    save: save,
    load: load,
    clear: clear,
    exportJSON: exportJSON,
    importJSON: importJSON
  };
})(this);