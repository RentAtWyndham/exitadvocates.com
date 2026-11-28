// Offline checks for the pure helpers in Mailer.gs. Run: node backend/mailer_test.js
const fs = require('fs'); const vm = require('vm'); const path = require('path');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, 'Mailer.gs'), 'utf8'), ctx);
let pass = 0, fail = 0;
function ok(name, cond) { if (cond) pass++; else { fail++; console.log('FAIL', name); } }

ok('valid email', ctx.validEmail('a.b@example.com'));
ok('invalid: no dot', !ctx.validEmail('a@example'));
ok('invalid: two addresses', !ctx.validEmail('a@x.com, b@y.com'));
ok('invalid: empty', !ctx.validEmail(''));
ok('first name plain', ctx.firstName('mary jones') === 'Mary');
ok('first name junk falls back', ctx.firstName('123') === 'there');
ok('first name empty falls back', ctx.firstName('') === 'there');
ok('ramp day 1', ctx.capForDay(0, 1000) === 50);
ok('ramp day 5', ctx.capForDay(4, 1000) === 700);
ok('ramp day 6 = cap', ctx.capForDay(5, 1000) === 1000);
ok('ramp never exceeds a small cap', ctx.capForDay(3, 120) === 120);

const settings = { SITE: 'https://www.exitadvocates.com', POSTAL_ADDRESS: '1 Main St, Town, CA 90000' };
const b1 = ctx.renderBody({ first: 'Ann', spoke: 'Yes' }, settings, 'https://x/exec?u=T');
ok('greeting', b1.startsWith('Hello Ann,'));
ok('spoke line present', b1.includes('We spoke some time ago about your Wyndham timeshare. I hope you are well.'));
ok('story link', b1.includes('https://www.exitadvocates.com/tell-your-story'));
ok('testimonial link', b1.includes('https://www.exitadvocates.com/testimonial'));
ok('address', b1.includes('1 Main St, Town, CA 90000'));
ok('unsubscribe link', b1.includes('https://x/exec?u=T'));
ok('no placeholders left', !/\{\{/.test(b1));
ok('ends with unsubscribe', b1.trim().endsWith('https://x/exec?u=T'));
ok('signoff', b1.includes('\nBest,\nJohn Ellis\nExit Advocates\n'));
ok('P.S. cross-offer present, after the signature', b1.indexOf('P.S. Not every owner') > b1.indexOf('Exit Advocates\n1 Main St') && b1.includes('https://www.rentatwyndham.com/rent-your-points'));
const b2 = ctx.renderBody({ first: '', spoke: 'No' }, settings, 'u');
ok('no spoke line for strangers', !b2.includes('We spoke') && b2.includes('\nI hope you are well.'));
ok('fallback greeting', b2.startsWith('Hello there,'));
ok('no guarantee words', !/guarantee|refund|cancel/i.test(b1));

const rows = [
  { email: 'a@x.com', status: 'Sent' }, { email: 'A@x.com', status: '' }, { email: 'b@x.com', status: '' },
  { email: 'bad', status: '' }, { email: 'c@x.com', status: '' }, { email: 'B@X.com', status: '' },
  { email: 'd@x.com', status: '' }, { email: '', status: '' }, { email: 'e@x.com', status: '' },
];
const p = ctx.pickRows(rows, { 'c@x.com': true }, 2);
ok('picks only up to cap', p.picked.length === 2 && p.picked[0] === 2 && p.picked[1] === 6);
const why = {}; p.skipped.forEach((k) => { why[k.i] = k.why; });
ok('already-sent address is a duplicate', why[1] === 'Duplicate');
ok('invalid skipped', why[3] === 'Invalid address');
ok('suppressed skipped', why[4] === 'Suppressed');
ok('second copy skipped', why[5] === 'Duplicate');
ok('cap 0 picks none', ctx.pickRows(rows, {}, 0).picked.length === 0);

const bt = "Address not found\nYour message wasn't delivered to old.owner@example.com because the address couldn't be found.\nFinal-Recipient: rfc822; Other@Example.org\n";
const ba = ctx.bouncedAddresses(bt);
ok('bounce parse', ba.length === 2 && ba.includes('old.owner@example.com') && ba.includes('other@example.org'));
ok('bounce parse empty', ctx.bouncedAddresses('hello').length === 0);

console.log(fail ? 'FAILED ' + fail : 'ALL ' + pass + ' CHECKS PASSED');
process.exit(fail ? 1 : 0);
