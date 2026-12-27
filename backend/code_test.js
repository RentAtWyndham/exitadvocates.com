// Offline checks for the pure helpers in Code.gs. Run: node backend/code_test.js
const fs = require('fs'); const vm = require('vm'); const path = require('path');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, 'Code.gs'), 'utf8'), ctx);
let pass = 0, fail = 0;
function ok(name, cond) { if (cond) pass++; else { fail++; console.log('FAIL', name); } }
const long = 'They told me the fees would never go up.';

ok('clean trims and caps', ctx.clean('  a  ') === 'a' && ctx.clean('x'.repeat(6000)).length === 5000);
ok('clean defuses formulas', ctx.clean('=HYPERLINK("x")').startsWith("'=") && ctx.clean('+1 555').startsWith("'+") && ctx.clean('@a').startsWith("'@"));
ok('clean null', ctx.clean(null) === '' && ctx.clean(undefined) === '');
ok('path default owner', ctx.pathOf({}) === 'Owner');
ok('path insider', ctx.pathOf({ path: 'insider' }) === 'Insider');
ok('path testimonial by old field', ctx.pathOf({ relationship: 'Testimonial' }) === 'Testimonial');
ok('path junk -> owner', ctx.pathOf({ path: 'zzz' }) === 'Owner');

ok('owner ok', ctx.problem({ name: 'A', email: 'a@b.co', what_told: long, consent_contact: 'Yes' }) === '');
ok('owner needs name', ctx.problem({ email: 'a@b.co', what_told: long, consent_contact: 'Yes' }) !== '');
ok('owner needs contact', ctx.problem({ name: 'A', what_told: long, consent_contact: 'Yes' }) !== '');
ok('owner needs consent', ctx.problem({ name: 'A', phone: '1', what_told: long, consent_contact: 'No' }) !== '');
ok('owner needs account', ctx.problem({ name: 'A', phone: '1', what_told: 'short', consent_contact: 'Yes' }) !== '');
ok('insider may be anonymous', ctx.problem({ path: 'Insider', what_told: long }) === '');
ok('insider still needs account', ctx.problem({ path: 'Insider', what_told: 'x' }) !== '');
ok('testimonial needs name and contact', ctx.problem({ relationship: 'Testimonial', what_told: long, consent_contact: 'Yes' }) !== '');
ok('old site payload still accepted', ctx.problem({ name: 'T', relationship: 'I am the owner', email: 't@example.com', what_told: long, consent_contact: 'Yes', consent_share: 'No' }) === '');

ok('header has every field once', ctx.HEADER.length === new Set(ctx.HEADER).size && ctx.FIELDS.every((f) => ctx.HEADER.includes(f)));
const oldHeader = ['Case ID', 'Received (PT)', 'name', 'relationship', 'phone', 'email', 'state', 'what_told', 'Status', 'Notes', 'Case folder', 'Ack sent'];
const add = ctx.missingColumns(oldHeader);
ok('missing columns found', add.includes('path') && add.includes('Practice tags') && !add.includes('name'));
const full = oldHeader.concat(add);
const r = ctx.rowFor(full, { 'Case ID': 'EA-0003', name: 'A', path: 'Insider', Status: 'New', what_told: long });
ok('row follows the sheet header order', r.length === full.length && r[0] === 'EA-0003' && r[2] === 'A' && r[8] === 'New' && r[full.indexOf('path')] === 'Insider');
ok('unknown columns left blank', r[full.indexOf('Notes')] === '');
ok('age from string', Math.round(ctx.ageHours('2026-11-27 08:00', new Date('2026-11-28T10:00'))) === 26);
ok('age from date', Math.round(ctx.ageHours(new Date('2026-11-28T09:00'), new Date('2026-11-28T10:00'))) === 1);
ok('age junk is 0', ctx.ageHours('nonsense', new Date()) === 0);
ok('tags list', ctx.TAGS.length >= 12 && new Set(ctx.TAGS).size === ctx.TAGS.length);

const s1 = ctx.ackSender(['other@x.com', 'exitadvocates@gmail.com'], 'jellis@rentatwyndham.com');
ok('ack from EA alias', s1.send === true && s1.from === 'exitadvocates@gmail.com');
const s2 = ctx.ackSender([], 'jellis@rentatwyndham.com');
ok('no alias on rental account -> no ack', s2.send === false);
const s3 = ctx.ackSender([], 'someone@gmail.com');
ok('no alias on other account -> default sender', s3.send === true && s3.from === '');
ok('domain alias accepted', ctx.ackSender(['john@exitadvocates.com'], 'x@rentatwyndham.com').from === 'john@exitadvocates.com');
ok('rental alias never used', ctx.ackSender(['info@rentatwyndham.com'], 'jellis@rentatwyndham.com').send === false);

ok('path petition', ctx.pathOf({ path: 'petition' }) === 'Petition');
ok('petition ok without a story', ctx.problem({ path: 'Petition', name: 'A B', email: 'a@b.co', state: 'TX', consent_petition: 'Yes' }) === '');
ok('petition needs name', ctx.problem({ path: 'Petition', email: 'a@b.co', state: 'TX', consent_petition: 'Yes' }) !== '');
ok('petition needs email', ctx.problem({ path: 'Petition', name: 'A', email: 'nope', state: 'TX', consent_petition: 'Yes' }) !== '');
ok('petition needs state', ctx.problem({ path: 'Petition', name: 'A', email: 'a@b.co', consent_petition: 'Yes' }) !== '');
ok('petition needs permission', ctx.problem({ path: 'Petition', name: 'A', email: 'a@b.co', state: 'TX', consent_petition: 'No' }) !== '');
const hdr = ['Case ID', 'path', 'Status'];
ok('petition count skips tests and other paths', ctx.countPetition([hdr, ['EA-1', 'Petition', 'Signed'], ['EA-2', 'Petition', 'TEST'], ['EA-3', 'Owner', 'New'], ['EA-4', 'Petition', 'Signed']], hdr) === 2);
ok('petition count with no path column', ctx.countPetition([['x']], ['x']) === 0);

ok('story boxes keep 40,000', ['what_told', 'documents', 'want'].every((k) => ctx.clean('x'.repeat(45000), ctx.LONG[k]).length === 40000));
ok('other boxes stay at 5,000', ctx.LONG.contract_says === undefined && ctx.clean('x'.repeat(6000), ctx.LONG.name).length === 5000);

// doPost end to end with stand-in Google services.
function post(d) {
  const rows = [ctx.HEADER.slice()], sent = { ack: 0, alert: 0 };
  const sh = { getLastRow: () => rows.length, getLastColumn: () => rows[0].length, appendRow: (r) => rows.push(r), setFrozenRows() {},
    getRange: () => ({ getValues: () => [rows[0]], setValues() {}, setValue() {} }) };
  Object.assign(ctx, {
    console: { error() {} },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: () => sh, getUrl: () => 'u' }) },
    Utilities: { formatDate: () => '2026-12-27 10:00' },
    Session: { getEffectiveUser: () => ({ getEmail: () => 'someone@gmail.com' }) },
    MailApp: { sendEmail() { sent.alert++; } },
    GmailApp: { getAliases: () => [], sendEmail() { sent.ack++; } },
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => null, setProperty() {} }) },
    CacheService: { getScriptCache: () => ({ remove() {} }) },
    DriveApp: { createFolder: () => ({ getId: () => '1', createFolder: () => ({ getUrl: () => 'f' }) }) },
    ContentService: { MimeType: {}, createTextOutput: (s) => ({ setMimeType: () => JSON.parse(s) }) },
  });
  const res = ctx.doPost({ postData: { contents: JSON.stringify(d) } });
  const row = rows[1] || [];
  return { res, sent, get: (k) => row[rows[0].indexOf(k)] };
}
const report = { name: 'A', email: 'a@b.co', what_told: 'y'.repeat(12000), consent_contact: 'Yes' };
const good = post(report);
ok('long story saved whole', good.get('what_told').length === 12000 && good.get('Status') === 'New' && good.sent.ack === 1);
const bot = post(Object.assign({ website: 'http://spam.example' }, report));
ok('hidden box filled -> saved and marked', bot.res.ok === true && bot.res.case_id === 'EA-0001' && bot.get('Status') === 'CHECK - possible spam');
ok('hidden box filled -> John told, sender not emailed', bot.sent.alert === 1 && bot.sent.ack === 0);
ok('spam signature not counted', ctx.countPetition([hdr, ['EA-1', 'Petition', 'CHECK - possible spam']], hdr) === 0);

console.log(fail ? 'FAILED ' + fail : 'ALL ' + pass + ' CHECKS PASSED');
process.exit(fail ? 1 : 0);
