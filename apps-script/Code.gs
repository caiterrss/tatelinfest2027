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

// Column order in the RSVPs tab. First name / Last name / Email match the Guest list tab.
const COLUMNS = [
  ['submittedAt', 'Submitted at'],
  ['firstName', 'First name'],
  ['lastName', 'Last name'],
  ['email', 'Email address'],
  ['attending', 'Coming?'],
  ['partyNames', 'Also on the invite'],
  ['dietary', 'Dietary requirements'],
  ['song', 'Song request'],
  ['message', 'Message for us'],
];

function doPost(e) {
  try {
    const p = (e && e.parameter) || {};

    // Bots fill the hidden "website" field; people never see it.
    if (p.website) return json_({ ok: true });

    const firstName = clean_(p.firstName, 80);
    const lastName = clean_(p.lastName, 80);
    const email = clean_(p.email, 200);
    const attending = p.attending === 'yes' ? 'Yes' : p.attending === 'no' ? 'No' : '';
    if (!firstName || !lastName || !email || !attending) {
      return json_({ ok: false, error: 'Please fill in your name, email and whether you can come.' });
    }

    const row = {
      submittedAt: new Date(),
      firstName: firstName,
      lastName: lastName,
      email: email,
      attending: attending,
      partyNames: clean_(p.partyNames, 300),
      dietary: attending === 'Yes' ? clean_(p.dietary, 500) : '',
      song: attending === 'Yes' ? clean_(p.song, 200) : '',
      message: clean_(p.message, 1000),
    };

    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      const sheet = getTab_();
      sheet.appendRow(COLUMNS.map(function (c) { return row[c[0]]; }));
    } finally {
      lock.releaseLock();
    }

    notify_(row);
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

function notify_(row) {
  const name = row.firstName + ' ' + row.lastName;
  if (SEND_CONFIRMATION_EMAIL && /@/.test(row.email)) {
    const body = row.attending === 'Yes'
      ? 'Hi ' + row.firstName + ',\n\nYour wristband is booked! See you at Tatelinfest.\n\n' +
        'Friday 10 September 2027, 5pm to 1am\nThe Depot, 1 Carpenters Mews, North Road, London N7 9EF\n' +
        'Dress code: summer cocktail. No under 14s.\n\nCaitlin & James'
      : 'Hi ' + row.firstName + ',\n\nThanks for letting us know. We\'ll miss you at Tatelinfest!\n\nCaitlin & James';
    MailApp.sendEmail({ to: row.email, subject: 'Tatelinfest 2027: your RSVP', body: body, name: 'Tatelinfest' });
  }
  if (NOTIFY_EMAIL) {
    MailApp.sendEmail(NOTIFY_EMAIL, 'RSVP: ' + name + ' (' + row.attending + ')',
      COLUMNS.map(function (c) { return c[1] + ': ' + row[c[0]]; }).join('\n'));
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
