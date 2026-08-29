/* Valores seguros: entorno hostil. Toda entrada pasa por aquí.
   Prohibido: NaN, Infinity, negativos fuera de rango, strings basura. */
(function (global) {
  'use strict';

  function isNum(v) {
    return typeof v === 'number' && isFinite(v);
  }

  function toInt(v, fallback, min, max) {
    var n = parseInt(v, 10);
    if (!isNum(n)) return fallback;
    if (min !== undefined && n < min) return min;
    if (max !== undefined && n > max) return max;
    return n;
  }

  function toFloat(v, fallback, min, max) {
    var sf = String(v === undefined || v === null ? '' : v).replace(',', '.').trim();
    var n = parseFloat(sf);
    if (!isNum(n)) return fallback;
    if (min !== undefined && n < min) return min;
    if (max !== undefined && n > max) return max;
    return n;
  }

  function toPos(v, fallback) {
    return toInt(v, fallback, 1);
  }

  function toReps(v, fallback) {
    return toInt(v, fallback, 1, 1000);
  }

  function toRestSec(v, fallback) {
    return toInt(v, fallback, 5, 3600);
  }

  function toWeight(v, fallback, maxKg) {
    return toFloat(v, fallback, 0, maxKg || 2000);
  }

  function toString(v, maxLen) {
    if (v === undefined || v === null) return '';
    var s = String(v);
    if (maxLen) s = s.slice(0, maxLen);
    return s;
  }

  function toId(v) {
    return toString(v, 60);
  }

  function toCalendar(v, len) {
    return toString(v, len || 10);
  }

  function normName(raw) {
    return String(raw === undefined || raw === null ? '' : raw).replace(/\s+/g, ' ').trim().slice(0, 80);
  }

  global.Normalize = {
    isNum: isNum,
    toInt: toInt,
    toFloat: toFloat,
    toPos: toPos,
    toReps: toReps,
    toRestSec: toRestSec,
    toWeight: toWeight,
    toString: toString,
    toId: toId,
    toCalendar: toCalendar,
    name: normName,
    inp: function (v, maxLen) { return toString(v, maxLen); }
  };
})(this);