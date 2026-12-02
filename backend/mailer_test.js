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
const b1 = ctx.renderBody({ first: 'Ann', last: 'ADAMS' }, settings, 'https://x/exec?u=T');
ok('greeting', b1.startsWith('Dear Adams family,'));
ok('founders paragraph', b1.includes('Founders role at ResortShare or Optimal Owner Care, 10 to 16 years ago'));
ok('mission and Wyndham paragraph', b1.includes('now ready to fulfill what I believe is my life') && b1.includes('Too many Wyndham owners have told me they lost') && b1.includes('promises made in the sales room that never appeared in the contract'));
{ const vp = ctx.verifyPlan([{email:'A@x.com',status:''},{email:'b@x.com',status:'Sent'},{email:'c@x.com',status:''},{email:'d@x.com',status:''},{email:'e@x.com',status:'Skipped'},{email:'f@x.com',status:''}], {'a@x.com':'invalid','b@x.com':'invalid','c@x.com':'catch_all','d@x.com':'ok','e@x.com':'invalid','f@x.com':'Disposable'});
  ok('verify: unsent invalid -> Invalid', vp.bad.some(k=>k.i===0&&k.status==='Invalid'));
  ok('verify: sent invalid -> Bounced', vp.bad.some(k=>k.i===1&&k.status==='Bounced'));
  ok('verify: disposable any case', vp.bad.some(k=>k.i===5));
  ok('verify: ok and skipped untouched', vp.bad.length===3 && !vp.bad.some(k=>k.i===3||k.i===4));
  ok('verify: catch_all noted only', vp.risky.length===1 && vp.risky[0].i===2); }
ok('send window', !ctx.inSendWindow(0) && !ctx.inSendWindow(7) && ctx.inSendWindow(8) && ctx.inSendWindow(16) && !ctx.inSendWindow(17));
{ const ix = ctx.clientIndex([{email:'Client@x.com',source:'a'},{first:'Mary Ann',last:'Jones',source:'b'},{first:'Nancy',last:'F',source:'c'}]);
  ok('client by email', ctx.clientMatch({email:' client@X.com '}, ix) === 'a');
  ok('client by first word + last', ctx.clientMatch({email:'z@y.com',first:'mary',last:'JONES'}, ix) === 'b');
  ok('short form ignored', ctx.clientMatch({email:'q@y.com',first:'Nancy',last:'Fisher'}, ix) === '' && ctx.clientMatch({email:'q@y.com',first:'Nancy',last:'F'}, ix) === '');
  ok('no index = no match', ctx.clientMatch({email:'client@x.com'}, null) === '');
  ok('splitName', JSON.stringify(ctx.splitName('(keith) Keith Lawrence')) === JSON.stringify({first:'Keith',last:'Lawrence'}) && ctx.splitName('Nicole') === null);
  const c = ctx.clientColumns(['Owner','Renter Name','Renter Email','Guest First','Guest Last','Resort','Check-In']);
  ok('columns found', c.emails.join()==='2' && c.full.join()==='0,1' && c.pairs.length===1 && c.pairs[0].join()==='3,4');
  const got = ctx.clientsFromValues([['Renter Name','Email'],['Bob Smith','b@s.com'],['','']], 's');
  ok('clientsFromValues', got.length===2);
  ok('parse sources', JSON.stringify(ctx.parseClientSources('abc:Excluded - review|Do Not Contact; def')) === JSON.stringify([{id:'abc',tabs:['Excluded - review','Do Not Contact']},{id:'def',tabs:['*']}]));
  const pk = ctx.pickRows([{email:'client@x.com',status:''},{email:'ok@x.com',status:''}], {}, 5, ix);
  ok('pickRows skips client', pk.picked.join()==='1' && pk.skipped[0].why==='a'); }
ok('opening line', b1.includes('We have spoken in the past, though it may have been many years ago. I hope you are well.') && b1.includes('expert advocate for owners'));
ok('story link', b1.includes('https://www.exitadvocates.com/tell-your-story'));
ok('testimonial link', b1.includes('https://www.exitadvocates.com/testimonial'));
ok('address', b1.includes('1 Main St, Town, CA 90000'));
ok('unsubscribe link', b1.includes('https://x/exec?u=T'));
ok('no placeholders left', !/\{\{/.test(b1));
ok('ends with unsubscribe', b1.trim().endsWith('https://x/exec?u=T'));
ok('signoff: title, phone, email, city, then both sites', b1.includes('\nBest,\nJohn Ellis\nCEO and Owner\n(510) 426-6367\njohn@exitadvocates.com\nCosta Mesa, California\n\nExit Advocates: https://www.exitadvocates.com\nRentAtWyndham: https://www.rentatwyndham.com\n'));
ok('petition link and the mission paragraph', b1.includes('https://www.exitadvocates.com/petition') && b1.includes('every state attorney general') && b1.includes('systematic and predatory'));
ok('credentials paragraph', b1.includes('neither a telemarketer nor a stranger') && b1.includes('https://www.exitadvocates.com/#testimonials') && b1.includes('https://www.facebook.com/groups/1183305659314686') && b1.includes('https://www.facebook.com/groups/179510239124605') && b1.includes('call me at (510) 426-6367'));
ok('postal address sits just above unsubscribe', b1.includes('1 Main St, Town, CA 90000\nTo stop receiving email from me'));
ok('P.S. cross-offer present, after the signature', b1.indexOf('P.S. Not every owner') > b1.indexOf('RentAtWyndham: https') && b1.includes('https://www.rentatwyndham.com/rent-your-points'));
const h1 = ctx.renderHtml({ first: 'Ann', last: "O'BRIEN & <b>" }, settings, 'https://x/exec?u=T');
ok('html greeting falls back safely on a bad name', h1.includes('Hello,') && !h1.includes('<b>'));
const h2 = ctx.renderHtml({ first: 'Ann', last: 'ADAMS' }, settings, 'https://x/exec?u=T');
ok('html greeting', h2.includes('Dear Adams family,'));
ok('html story and testimonial links', h2.includes('href="https://www.exitadvocates.com/tell-your-story"') && h2.includes('href="https://www.exitadvocates.com/testimonial"'));
ok('html both logos over https', h2.includes('src="https://www.exitadvocates.com/assets/img/logo-mark-96.png"') && h2.includes('src="https://www.exitadvocates.com/assets/img/raw-logo.png"'));
ok('html both sites under the signature', h2.includes('href="https://www.exitadvocates.com"') && h2.includes('href="https://www.rentatwyndham.com"'));
ok('html P.S. and unsubscribe', h2.includes('P.S. Not every owner') && h2.includes('href="https://x/exec?u=T"') && h2.includes('1 Main St, Town, CA 90000'));
ok('html signature block', h2.includes('CEO and Owner') && h2.includes('href="tel:5104266367"') && h2.includes('mailto:john@exitadvocates.com') && h2.includes('Costa Mesa, California') && h2.includes('/petition"'));
ok('html clean', !/\{\{|<script/i.test(h2) && (h2.match(/<p /g) || []).length >= 9);
const b2 = ctx.renderBody({ first: '', last: '' }, settings, 'u');
ok('family names', ctx.familyName('mcdonald') === 'Mcdonald' && ctx.familyName('McDonald') === 'McDonald' && ctx.familyName("O'BRIEN") === "O'Brien" && ctx.familyName('SMITH-JONES') === 'Smith-Jones' && ctx.familyName('x') === '' && ctx.familyName('12 Main') === '');
ok('fallback greeting', b2.startsWith('Hello,\n'));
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
