/**
 * SARMAT — приём записей с сайта в Google Таблицу.
 * Вставьте этот код в таблицу: Расширения → Apps Script, затем
 * Начать развёртывание → Новое развёртывание → Веб-приложение,
 * «Выполнять как: я», «Доступ: все». Скопируйте ссылку /exec и вставьте её
 * в sarmat/index.html в строку SHEET_URL.
 */
var SHEET = 'Записи';
var HEAD = ['Создано', 'Дата', 'Время', 'Сеанс', 'Минут', 'Цена, ₸', 'Для кого', 'Имя', 'Телефон', 'Статус', 'Комментарий'];

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET) || ss.insertSheet(SHEET);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEAD);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEAD.length).setFontWeight('bold').setBackground('#0A2D5B').setFontColor('#EAF4FF');
    sh.getRange('B:B').setNumberFormat('@');
    sh.getRange('C:C').setNumberFormat('@');
    var rule = SpreadsheetApp.newDataValidation().requireValueInList(['Новая', 'Подтверждена', 'Отменена', 'Пришёл'], true).build();
    sh.getRange('J2:J').setDataValidation(rule);
  }
  return sh;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function toMin_(t) { var p = String(t).split(':'); return (+p[0]) * 60 + (+p[1] || 0); }

function cellStr_(v, fmt) {
  if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone(), fmt);
  return String(v);
}

/** Активные записи (не отменённые) начиная с сегодняшнего дня. */
function active_() {
  var sh = sheet_(), n = sh.getLastRow();
  if (n < 2) return [];
  var today = Utilities.formatDate(new Date(), 'Asia/Almaty', 'yyyy-MM-dd');
  return sh.getRange(2, 1, n - 1, HEAD.length).getValues()
    .map(function (r) { return { date: cellStr_(r[1], 'yyyy-MM-dd'), time: cellStr_(r[2], 'HH:mm'), min: +r[4] || 60, status: r[9] }; })
    .filter(function (b) { return b.date >= today && b.status !== 'Отменена'; });
}

/** GET ?action=busy → занятые интервалы, чтобы сайт скрыл эти часы. */
function doGet(e) {
  return json_({ ok: true, busy: active_().map(function (b) { return { date: b.date, time: b.time, min: b.min }; }) });
}

/** POST (text/plain JSON) → новая запись. */
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var d = JSON.parse(e.postData.contents || '{}');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date) || !/^\d{2}:\d{2}$/.test(d.time) || !d.name || !d.phone) {
      return json_({ ok: false, error: 'bad_request' });
    }
    var start = toMin_(d.time), end = start + (+d.min || 60);
    var clash = active_().some(function (b) {
      if (b.date !== d.date) return false;
      var s = toMin_(b.time), f = s + b.min;
      return start < f && s < end;
    });
    var sh = sheet_();
    sh.appendRow([new Date(), d.date, d.time, String(d.service).slice(0, 120), +d.min || 60, +d.price || '',
      d.who === 'm' ? 'Мужчина' : 'Женщина', String(d.name).slice(0, 60), "'" + String(d.phone).slice(0, 30),
      'Новая', clash ? 'Пересекается с другой записью, уточнить время' : '']);
    return json_({ ok: !clash, error: clash ? 'busy' : null });
  } finally {
    lock.releaseLock();
  }
}
