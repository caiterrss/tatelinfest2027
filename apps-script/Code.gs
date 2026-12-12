/**
 * Tatelinfest RSVP receiver.
 *
 * Saves every RSVP from the website into an "RSVPs" tab of the
 * "Tatelin fest 2027" spreadsheet. The tab is created on the first RSVP.
 * Setup steps: see README.md ("Connect the RSVP form").
 */

const SPREADSHEET_ID = '1lJXih6zQ7EOeNq379WXNRLStfoUcfQFIMcI3wcQsCqQ';
const TAB_NAME = 'RSVPs';

// Send the guest a short confirmation email from your Google account.
const SEND_CONFIRMATION_EMAIL = true;
// Email the couple on every RSVP. Leave '' to turn off.
const NOTIFY_EMAIL = 'tatelinfest@gmail.com';

// One row per ticket holder. First name / Last name / Email address match the Guest list tab.
const COLUMNS = [
  ['submittedAt', 'Submitted at'],
  ['firstName', 'First name'],
  ['lastName', 'Last name'],
  ['attending', 'Coming?'],
  ['holder', 'Ticket holder'],
  ['bookedBy', 'Booked by'],
  ['email', 'Email address'],
  ['dietary', 'Dietary requirements'],
  ['song', 'Song request'],
  ['terms', 'Agreed to T&Cs'],
  ['message', 'Message for us'],
];
const MAX_EXTRA = 5; // up to 6 ticket holders per RSVP

function doPost(e) {
  try {
    const p = (e && e.parameter) || {};

    // Bots fill the hidden "website" field; people never see it.
    if (p.website) return json_({ ok: true });

    const firstName = clean_(p.firstName, 80);
    const lastName = clean_(p.lastName, 80);
    const email = clean_(p.email, 200);
    const going = p.attending === 'yes';
    if (!firstName || !lastName || !email || (p.attending !== 'yes' && p.attending !== 'no')) {
      return json_({ ok: false, error: 'Please fill in your name, email and whether you can come.' });
    }
    if (going && p.terms !== 'yes') {
      return json_({ ok: false, error: 'Please agree to the terms and conditions.' });
    }

    const extra = going ? Math.max(0, Math.min(MAX_EXTRA, parseInt(p.extraCount, 10) || 0)) : 0;
    const people = [{ first: firstName, last: lastName, dietary: p.dietary1, song: p.song1 }];
    for (let n = 2; n <= extra + 1; n++) {
      const f = clean_(p['first' + n], 80), l = clean_(p['last' + n], 80);
      if (!f || !l) return json_({ ok: false, error: 'Please add a first and last name for ticket holder ' + n + '.' });
      people.push({ first: f, last: l, dietary: p['dietary' + n], song: p['song' + n] });
    }

    const now = new Date();
    const bookedBy = firstName + ' ' + lastName;
    const message = clean_(p.message, 1000);
    const rows = people.map(function (h, i) {
      const row = {
        submittedAt: now,
        firstName: h.first,
        lastName: h.last,
        attending: going ? 'Yes' : 'No',
        holder: (i + 1) + ' of ' + people.length,
        bookedBy: bookedBy,
        email: email,
        dietary: going ? clean_(h.dietary, 500) : '',
        song: going ? clean_(h.song, 200) : '',
        terms: going ? 'Yes' : '',
        message: i === 0 ? message : '',
      };
      return COLUMNS.map(function (c) { return row[c[0]]; });
    });

    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      const sheet = getTab_();
      sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, COLUMNS.length).setValues(rows);
    } finally {
      lock.releaseLock();
    }

    notify_({ firstName: firstName, email: email, going: going, people: people, bookedBy: bookedBy, rows: rows });
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'Something went wrong saving your RSVP.' });
  }
}

// Lets you check the deployment in a browser: open the /exec URL and you should see {"ok":true,"service":"tatelinfest-rsvp"}.
function doGet() {
  return json_({ ok: true, service: 'tatelinfest-rsvp' });
}

function getTab_() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(TAB_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(TAB_NAME);
    sheet.appendRow(COLUMNS.map(function (c) { return c[1]; }));
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, COLUMNS.length).setFontWeight('bold').setBackground('#097d4c').setFontColor('#fffddb');
    sheet.getRange('A:A').setNumberFormat('d mmm yyyy, hh:mm');
  }
  return sheet;
}

function notify_(r) {
  const names = r.people.map(function (h) { return h.first + ' ' + h.last; });
  if (SEND_CONFIRMATION_EMAIL && /@/.test(r.email)) {
    const body = r.going
      ? 'Hi ' + r.firstName + ',\n\n' +
        'Ticket secured! You\'re going to Tatelinfest 2027!' +
        (names.length > 1 ? '\n\nTickets secured for: ' + names.join(', ') + '.' : '') + '\n\n' +
        'Friday 10 September 2027, 5pm to 1am\nThe Depot, 1 Carpenters Mews, North Road, London N7 9EF\n' +
        'Dress code: summer cocktail. No under 14s.\n\n' +
        'Check out our useful information: https://caiterrss.github.io/tatelinfest2027/useful-information.html\n\nCaitlin & James'
      : 'Hi ' + r.firstName + ',\n\nYour RSVP has been received. We\'re sorry to hear you can\'t make it to Tatelinfest 2027! ' +
        'Your ticket has been returned to the box office, but we\'ll make sure the headliners know you\'re sending your love from afar.\n\nCaitlin & James';
    MailApp.sendEmail({ to: r.email, subject: r.going ? 'Tatelinfest 2027: ticket secured!' : 'Tatelinfest 2027: your RSVP', body: body, name: 'Tatelinfest' });
  }
  if (NOTIFY_EMAIL) {
    const header = COLUMNS.map(function (c) { return c[1]; });
    const lines = r.rows.map(function (row) {
      return row.map(function (v, i) { return header[i] + ': ' + v; }).join('\n');
    });
    MailApp.sendEmail(NOTIFY_EMAIL, 'RSVP: ' + r.bookedBy + ' (' + (r.going ? 'Going, ' + names.length : 'Not going') + ')',
      lines.join('\n\n'));
  }
}

function clean_(v, max) {
  let s = String(v == null ? '' : v).trim().slice(0, max);
  // Stop a value being read as a spreadsheet formula.
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
