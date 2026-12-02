/**
 * EA Mailer v1.12 - Apps Script bound to the private Google Sheet "EA Mailer". Line: EA.
 * Sends John's outreach email to the people on the "List" tab, a capped number per day, with an
 * unsubscribe link, a suppression list, bounce handling and an automatic pause.
 *
 * SAFETY
 *  - MODE on the Settings tab is DRYRUN until John changes it to LIVE. DRYRUN sends nothing.
 *  - LIVE refuses to run unless this script runs under an @exitadvocates.com account, so no outreach
 *    ever leaves from the rental business address or uses its daily email allowance.
 *  - The daily cap ramps up (50, 100, 200, 400, 700, then DAILY_CAP) from the first live day.
 *  - If more than 8% of a day's sends bounce, MODE is set to PAUSED and the owner is emailed.
 *
 * TABS (made by setup()):
 *  List     email | first_name | last_name | status | sent_at | note
 *  Suppress email | reason | date            (unsubscribed, bounced, or do-not-contact)
 *  Settings key | value
 *  Log      time | event | detail
 *
 * loadFromMaster() fills List from a tab named "Master" (the imported owner CSV), then deletes that tab so no phone
 * numbers or street addresses stay in this sheet.
 * RUN ORDER: setup() once -> fill Settings and List -> sendTest() -> John sets MODE = LIVE -> installTriggers().
 * Web app (Deploy > Web app, execute as Me, access Anyone) serves the unsubscribe link.
 */
var RAMP = [50, 100, 200, 400, 700];
var BOUNCE_PAUSE = 0.08;
var DEFAULTS = [["MODE", "DRYRUN"], ["DAILY_CAP", 1000], ["FROM_NAME", "John Ellis"], ["SUBJECT", "After 15 years, I need your help"],
  ["POSTAL_ADDRESS", ""], ["SITE", "https://www.exitadvocates.com"], ["WEBAPP_URL", ""], ["CLIENT_SOURCES", ""]];

// What appears under John's name in every email.
var SIG = { title: "CEO and Owner", phone: "(510) 426-6367", email: "john@exitadvocates.com", city: "Costa Mesa, California" };

var BODY = [
  "{{greeting}}", "",
  "We have spoken in the past, though it may have been many years ago. I hope you are well.", "",
  "You may remember me from my Founders role at ResortShare or Optimal Owner Care, 10 to 16 years ago. If you recognize my name, it is likely because I pointed you in the right direction and may have saved you and your family a great deal of heartache, and thousands to tens of thousands of dollars, simply by being honest with you and telling you the truth, often at great personal and legal risk to myself.", "",
  "I am reaching out to let you know that I am still in the business. After more than 15 years, and conversations with thousands of Wyndham owners, I am well known in the timeshare community as an expert advocate for owners. I have heard the same story far too many times, and I am now ready to fulfill what I believe is my life's mission: to bring justice to the owners who have been systematically lied to and duped by Wyndham.", "",
  "Too many Wyndham owners have told me they lost their life savings, their retirements, their inheritances, and even worse. The owners I have spoken with describe the same things again and again: pressure to decide that day, promises made in the sales room that never appeared in the contract, and, when they asked for help afterward, being told that nothing could be done because they had signed. Many of them are older and trusted what they were told. It has gone on for decades, and it is still going on. I want it to stop.", "",
  "I cannot do this without you.", "",
  "I am looking to gather tens of thousands of owners' stories, along with petition signatures, and deliver them to every state attorney general, the Federal Trade Commission, the Consumer Financial Protection Bureau and lawmakers in Washington. Collectively, we must build the case and show that this is not the doing of a rogue salesperson here and there. I believe it is systematic and predatory, and it will take all of us to prove it.", "",
  "All I am asking is that you tell your story, in your own words: what you were told, what you signed because of it, and what happened afterward. One story is easy to dismiss. Thousands of them, side by side, are not.", "",
  "Tell your story here: {{site}}/tell-your-story", "",
  "Sign the petition here (it takes one minute): {{site}}/petition", "",
  "If I was of help to you along the way, a few words about that would mean a great deal too: {{site}}/testimonial", "",
  "You have no obligation of any kind. There is no cost, and nothing is published without your written permission.", "",
  "I know you get a great deal of spam, and you are right to be careful. I am neither a telemarketer nor a stranger, and I would like you to check for yourself before you reply. Read what other owners say about me: {{site}}/#testimonials", "",
  "See my public Facebook group, where I warn travelers about vacation scams: https://www.facebook.com/groups/1183305659314686", "",
  "And my Wisconsin Dells Rental Deals group, with more than 23,000 members: https://www.facebook.com/groups/179510239124605", "",
  "Or simply call me at " + SIG.phone + ". I answer my own phone.", "",
  "Best,", "John Ellis", SIG.title, SIG.phone, SIG.email, SIG.city, "", "Exit Advocates: {{site}}", "RentAtWyndham: https://www.rentatwyndham.com", "",
  "P.S. Not every owner I talk with wants out. If you still use and enjoy your ownership and simply have points you cannot use, I can help with that too. My other company rents owners' unused points for them: https://www.rentatwyndham.com/rent-your-points", "",
  "{{address}}",
  "To stop receiving email from me, click here: {{unsub}}"
].join("\n");

// ---------- pure helpers (covered by backend/mailer_test.js) ----------
function validEmail(e) { return /^[^\s@,;<>]+@[^\s@,;<>]+\.[A-Za-z]{2,}$/.test(String(e || "").trim()); }
// Owners get the letter in daytime: sends only from 8 AM to 5 PM Pacific (11 AM to 8 PM Eastern).
var SEND_HOURS = [8, 17];
function inSendWindow(hour) { return hour >= SEND_HOURS[0] && hour < SEND_HOURS[1]; }
function normEmail(e) { return String(e || "").trim().toLowerCase(); }
function firstName(n) { n = String(n || "").trim().split(/\s+/)[0] || ""; return /^[A-Za-z][A-Za-z'.-]{0,30}$/.test(n) ? n.charAt(0).toUpperCase() + n.slice(1) : "there"; }
// "ADAMS" or "adams" -> "Adams"; mixed case such as "McDonald" is left alone. Returns "" when there is no usable name.
function familyName(n) {
  n = String(n || "").trim().replace(/\s+/g, " ");
  if (!/^[A-Za-z][A-Za-z'. -]{0,40}$/.test(n) || n.length < 2) return "";
  if (n === n.toUpperCase() || n === n.toLowerCase()) n = n.toLowerCase().replace(/(^|[ '-])([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
  return n;
}
function greeting(row) { var fam = familyName(row.last); return fam ? "Dear " + fam + " family," : "Hello,"; }
function capForDay(dayIndex, dailyCap) { var c = dayIndex < RAMP.length ? RAMP[dayIndex] : dailyCap; return Math.max(0, Math.min(c, dailyCap)); }
function renderBody(row, settings, unsubUrl) {
  return BODY.replace("{{greeting}}", greeting(row)).replace(/\{\{site\}\}/g, settings.SITE)
    .replace("{{address}}", settings.POSTAL_ADDRESS).replace("{{unsub}}", unsubUrl);
}
// The same email as renderBody, laid out for people: small logo, readable type, both businesses under the signature.
// The plain-text version still goes with it, for mail programs that do not show HTML.
function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function linkify(t) { return t.replace(/(https?:\/\/[^\s<]+)/g, function (u) { return '<a href="' + u + '" style="color:#1d3557;font-weight:bold">' + u.replace(/^https?:\/\/(www\.)?/, "") + "</a>"; }); }
function renderHtml(row, settings, unsubUrl) {
  var text = renderBody(row, settings, unsubUrl), site = settings.SITE, img = site + "/assets/img/";
  var main = text.split("\nBest,\n")[0].trim(), ps = (text.match(/\nP\.S\. [^\n]+/) || [""])[0].trim();
  var P = '<p style="margin:0 0 16px">';
  var paras = main.split(/\n\s*\n/).map(function (p) { return P + linkify(esc(p)) + "</p>"; }).join("");
  return '<div style="background:#f6f3ec;padding:24px 12px"><div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2ddd3;border-radius:10px;padding:24px 22px;font-family:Georgia,\'Times New Roman\',serif;font-size:17px;line-height:1.6;color:#2b3648">' +
    '<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 22px"><tr><td style="padding-right:12px"><img src="' + img + 'logo-mark-96.png" width="56" height="56" alt="" style="display:block;border:0"></td>' +
    '<td style="font-family:Arial,Helvetica,sans-serif;font-size:22px;font-weight:bold;color:#1d3557">Exit <span style="color:#b4541a">Advocates</span></td></tr></table>' +
    paras + P + "Best,<br><strong>John Ellis</strong><br>" + esc(SIG.title) + '<br><a href="tel:' + SIG.phone.replace(/[^0-9]/g, "") + '" style="color:#2b3648;text-decoration:none">' + esc(SIG.phone) + '</a><br><a href="mailto:' + SIG.email + '" style="color:#1d3557">' + esc(SIG.email) + "</a><br>" + esc(SIG.city) + "</p>" +
    '<div style="margin:6px 0 12px;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#2b3648">' +
    '<table role="presentation" cellpadding="0" cellspacing="0" style="display:inline-block;vertical-align:top;margin:0 24px 10px 0"><tr><td style="padding:0 10px 0 0"><img src="' + img + 'logo-mark-96.png" width="48" height="48" alt="Exit Advocates" style="display:block;border:0"></td>' +
    '<td><strong>Exit Advocates</strong><br><a href="' + site + '" style="color:#1d3557">exitadvocates.com</a></td></tr></table>' +
    '<table role="presentation" cellpadding="0" cellspacing="0" style="display:inline-block;vertical-align:top;margin:0 0 10px 0"><tr><td style="padding:0 10px 0 0"><img src="' + img + 'raw-logo.png" width="50" height="49" alt="RentAtWyndham" style="display:block;border:0"></td>' +
    '<td><strong>RentAtWyndham</strong><br><a href="https://www.rentatwyndham.com" style="color:#1d3557">rentatwyndham.com</a></td></tr></table></div>' +
    (ps ? '<p style="margin:0 0 18px;padding:14px 16px;background:#f6f3ec;border-left:3px solid #b4541a;font-size:16px">' + linkify(esc(ps)) + "</p>" : "") +
    '<p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.5;color:#6b7482;border-top:1px solid #e2ddd3;padding-top:14px">' + esc(settings.POSTAL_ADDRESS) +
    '<br>To stop receiving email from me, <a href="' + unsubUrl + '" style="color:#6b7482">click here to unsubscribe</a>.</p></div></div>';
}
// Chooses which rows to send: empty status, valid, not suppressed, not a duplicate; at most `cap`.
function pickRows(rows, suppressed, cap, clients) {
  var seen = {}, picked = [], skipped = [];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i], e = normEmail(r.email);
    if (r.status) { if (e) seen[e] = true; continue; }
    if (!e) continue;
    if (!validEmail(e)) { skipped.push({ i: i, why: "Invalid address" }); continue; }
    if (suppressed[e]) { skipped.push({ i: i, why: "Suppressed" }); continue; }
    var cm = clientMatch(r, clients); if (cm) { skipped.push({ i: i, why: cm }); continue; }
    if (seen[e]) { skipped.push({ i: i, why: "Duplicate" }); continue; }
    seen[e] = true;
    if (picked.length < cap) picked.push(i);
  }
  return { picked: picked, skipped: skipped };
}
// ---- Existing clients are never emailed (John 2026-12-02) ----
// Tab "Clients": email | first | last | source. refreshClients() rebuilds it from Settings CLIENT_SOURCES
// ("sheetId:Tab A|Tab B; sheetId2:*" - * means every tab except lead tabs); rows with source "manual" are kept.
// A List row is a client when its email, or its first name (first word) plus last name, matches a Clients row.
// Short forms such as "Nancy F" are ignored: too broad to match safely.
function nameKey(first, last) {
  var f = String(first || "").trim().toLowerCase().split(/\s+/)[0] || "", l = String(last || "").trim().toLowerCase();
  return f && l && l.length > 1 ? f + " " + l : "";
}
function splitName(full) {
  var w = String(full || "").replace(/\(.*?\)/g, " ").replace(/[^A-Za-z' -]/g, " ").trim().split(/\s+/).filter(String);
  return w.length >= 2 ? { first: w[0], last: w[w.length - 1] } : null;
}
function clientIndex(rows) {
  var ix = { emails: {}, names: {} };
  rows.forEach(function (r) {
    var e = normEmail(r.email); if (e && validEmail(e)) ix.emails[e] = r.source || "client";
    var k = nameKey(r.first, r.last); if (k) ix.names[k] = r.source || "client";
  });
  return ix;
}
function clientMatch(row, ix) {
  if (!ix) return "";
  var e = normEmail(row.email); if (e && ix.emails[e]) return ix.emails[e];
  var k = nameKey(row.first, row.last); return k && ix.names[k] ? ix.names[k] : "";
}
// Which columns of a tab hold client emails and names, from its header row.
function clientColumns(header) {
  var h = header.map(function (x) { return String(x).trim().toLowerCase(); }), out = { emails: [], full: [], pairs: [] };
  h.forEach(function (x, i) {
    if (/e-?mail/.test(x)) out.emails.push(i);
    else if (/\bfirst\b/.test(x) && !/night|date|stay|time/.test(x)) { var j = h.findIndex(function (y, k) { return k > i && k <= i + 2 && /last/.test(y); }); if (j > 0) out.pairs.push([i, j]); }
    else if (!/last|first|user|file|resort|room|unit|tab/.test(x) && (/name/.test(x) || x === "owner" || x === "renter" || x === "payer" || x === "guest")) out.full.push(i);
  });
  return out;
}
function clientsFromValues(v, source) {
  var c = clientColumns(v[0] || []), out = [];
  for (var r = 1; r < v.length; r++) {
    c.emails.forEach(function (i) { var e = normEmail(v[r][i]); if (validEmail(e)) out.push({ email: e, first: "", last: "", source: source }); });
    c.pairs.forEach(function (p) { if (nameKey(v[r][p[0]], v[r][p[1]])) out.push({ email: "", first: v[r][p[0]], last: v[r][p[1]], source: source }); });
    c.full.forEach(function (i) { var n = splitName(v[r][i]); if (n) out.push({ email: "", first: n.first, last: n.last, source: source }); });
  }
  return out;
}
function parseClientSources(text) {
  return String(text || "").split(";").map(function (x) { return x.trim(); }).filter(String).map(function (x) {
    var k = x.indexOf(":"); return { id: (k < 0 ? x : x.slice(0, k)).trim(), tabs: k < 0 ? ["*"] : x.slice(k + 1).split("|").map(function (t) { return t.trim(); }) };
  });
}
function refreshClients() {
  var srcs = parseClientSources(settings_().CLIENT_SOURCES), rows = [], notes = [];
  srcs.forEach(function (s) {
    try {
      var book = SpreadsheetApp.openById(s.id);
      book.getSheets().forEach(function (sh) {
        var name = sh.getName(), all = s.tabs.indexOf("*") >= 0;
        if (all ? /inquir|lead/i.test(name) : s.tabs.indexOf(name) < 0) return;
        var got = clientsFromValues(sh.getDataRange().getValues(), book.getName() + " / " + name); rows = rows.concat(got);
        notes.push(name + " " + got.length);
      });
    } catch (err) { notes.push("NO ACCESS to one source (share it with this account as Viewer)"); }
  });
  var t = tab_("Clients", ["email", "first", "last", "source"]), v = t.getDataRange().getValues(), keep = [];
  for (var i = 1; i < v.length; i++) if (String(v[i][3]).trim().toLowerCase() === "manual") keep.push(v[i].slice(0, 4));
  var all = keep.concat(rows.map(function (r) { return [r.email, r.first, r.last, r.source]; }));
  if (t.getLastRow() > 1) t.getRange(2, 1, t.getLastRow() - 1, 4).clearContent();
  if (all.length) t.getRange(2, 1, all.length, 4).setValues(all);
  log_("clients", all.length + " client rows (" + keep.length + " manual); " + notes.join(", ")); return all.length;
}
function clients_() {
  var t = ss_().getSheetByName("Clients"); if (!t) return null;
  var v = t.getDataRange().getValues(), rows = [];
  for (var i = 1; i < v.length; i++) rows.push({ email: v[i][0], first: v[i][1], last: v[i][2], source: "existing client: " + String(v[i][3] || "client") });
  return clientIndex(rows);
}
function bouncedAddresses(text) {
  var out = {}, re = /(?:wasn't delivered to|couldn't be delivered to|Final-Recipient:\s*rfc822;|could not be delivered to|Address not found[\s\S]{0,80}?to)\s*<?([^\s<>;]+@[^\s<>;]+\.[A-Za-z]{2,})>?/gi, m;
  while ((m = re.exec(String(text || "")))) out[normEmail(m[1].replace(/[.,]$/, ""))] = true;
  return Object.keys(out);
}

// ---------- sheet plumbing ----------
function ss_() { return SpreadsheetApp.getActiveSpreadsheet(); }
// List-check results (tab "Verify": email | result, from MillionVerifier). Pure: which List rows to change.
// invalid / disposable: unsent rows become "Invalid", sent rows become "Bounced"; both are suppressed.
// catch_all / unknown: unsent rows become "Hold" (skipped by the sender; clear the status to release). On 12/1, 50% of catch_all and 25% of unknown hard-bounced.
var VERIFY_BAD = { invalid: true, disposable: true }, VERIFY_RISKY = { catch_all: true, unknown: true };
function verifyPlan(rows, results) {
  var out = { bad: [], risky: [] };
  rows.forEach(function (r, i) {
    var res = String(results[normEmail(r.email)] || "").trim().toLowerCase().replace(/[ -]/g, "_");
    if (VERIFY_BAD[res] && (!r.status || r.status === "Sent")) out.bad.push({ i: i, status: r.status ? "Bounced" : "Invalid", why: res });
    else if (VERIFY_RISKY[res] && !r.status) out.risky.push({ i: i, why: res });
  });
  return out;
}
// Run once from the editor after the Verify tab is filled. Safe to run again.
function applyVerify() {
  var vt = ss_().getSheetByName("Verify"); if (!vt) throw new Error("No Verify tab");
  var vv = vt.getDataRange().getValues(), results = {};
  for (var j = 1; j < vv.length; j++) results[normEmail(vv[j][0])] = vv[j][1];
  var sh = tab_("List", []), v = sh.getDataRange().getValues(), rows = [], cells = [];
  for (var i = 1; i < v.length; i++) { rows.push({ email: v[i][0], status: v[i][3] }); cells.push([v[i][3], v[i][4], v[i][5]]); }
  var plan = verifyPlan(rows, results), now = new Date(), sup = suppressed_(), add = [];
  plan.bad.forEach(function (k) {
    cells[k.i] = [k.status, cells[k.i][1] || now, "verify: " + k.why];
    var e = normEmail(rows[k.i].email); if (!sup[e]) { sup[e] = true; add.push([e, "invalid (list check)", now]); }
  });
  plan.risky.forEach(function (k) { cells[k.i] = ["Hold", cells[k.i][1], "verify: " + k.why]; });
  if (cells.length) sh.getRange(2, 4, cells.length, 3).setValues(cells);
  if (add.length) { var st = tab_("Suppress", ["email", "reason", "date"]); st.getRange(st.getLastRow() + 1, 1, add.length, 3).setValues(add); }
  log_("verify", plan.bad.length + " invalid or disposable marked and suppressed; " + plan.risky.length + " catch-all or unknown put on Hold");
}
function tab_(name, header) { var s = ss_().getSheetByName(name) || ss_().insertSheet(name); if (s.getLastRow() === 0) { s.appendRow(header); s.setFrozenRows(1); } return s; }
function log_(event, detail) { tab_("Log", ["time", "event", "detail"]).appendRow([new Date(), event, String(detail || "")]); }
function settings_() { var v = tab_("Settings", ["key", "value"]).getDataRange().getValues(), o = {}; for (var i = 1; i < v.length; i++) o[String(v[i][0]).trim()] = v[i][1]; return o; }
function setSetting_(k, val) { var s = tab_("Settings", ["key", "value"]), v = s.getDataRange().getValues(); for (var i = 1; i < v.length; i++) if (String(v[i][0]).trim() === k) { s.getRange(i + 1, 2).setValue(val); return; } s.appendRow([k, val]); }
function suppressed_() { var v = tab_("Suppress", ["email", "reason", "date"]).getDataRange().getValues(), o = {}; for (var i = 1; i < v.length; i++) o[normEmail(v[i][0])] = true; return o; }
function suppress_(email, reason) { email = normEmail(email); if (!email || suppressed_()[email]) return; tab_("Suppress", ["email", "reason", "date"]).appendRow([email, reason, new Date()]); }
function secret_() { var p = PropertiesService.getScriptProperties(), s = p.getProperty("UNSUB_SECRET"); if (!s) { s = Utilities.getUuid() + Utilities.getUuid(); p.setProperty("UNSUB_SECRET", s); } return s; }
function token_(email) { var sig = Utilities.computeHmacSha256Signature(normEmail(email), secret_()); return Utilities.base64EncodeWebSafe(normEmail(email)) + "." + Utilities.base64EncodeWebSafe(sig).slice(0, 22); }
function emailFromToken_(t) { try { var e = Utilities.newBlob(Utilities.base64DecodeWebSafe(String(t).split(".")[0])).getDataAsString(); return token_(e) === t ? e : null; } catch (err) { return null; } }
function me_() { return Session.getEffectiveUser().getEmail(); }

function setup() {
  tab_("List", ["email", "first_name", "last_name", "status", "sent_at", "note"]);
  tab_("Suppress", ["email", "reason", "date"]); tab_("Log", ["time", "event", "detail"]);
  var have = settings_(); DEFAULTS.forEach(function (d) { if (!(d[0] in have)) setSetting_(d[0], d[1]); });
  secret_(); log_("setup", "tabs and settings ready, running as " + me_());
}

function checkReady_(s) {
  if (!s.POSTAL_ADDRESS) return "Settings: POSTAL_ADDRESS is empty";
  if (!/^https:\/\/script\.google\.com\/.+\/exec$/.test(String(s.WEBAPP_URL))) return "Settings: WEBAPP_URL must be this script's web app URL ending in /exec";
  return "";
}

// Sends ONE email to the account that runs the script, in any mode. Use it to read the real thing.
function sendTest() {
  var s = settings_(), why = checkReady_(s); if (why) throw new Error(why);
  var row = { first: "John", last: "Ellis" }, u = s.WEBAPP_URL + "?u=" + token_(me_());
  GmailApp.sendEmail(me_(), "[TEST] " + s.SUBJECT, renderBody(row, s, u), { name: s.FROM_NAME, htmlBody: renderHtml(row, s, u) });
  log_("test", "sent to " + me_());
}

function sendBatch() {
  var lock = LockService.getScriptLock(); if (!lock.tryLock(5000)) return;
  try {
    var s = settings_(), mode = String(s.MODE || "DRYRUN").toUpperCase();
    if (mode === "PAUSED") { log_("skip", "MODE is PAUSED"); return; }
    var why = checkReady_(s); if (why) { log_("stop", why); return; }
    if (mode === "LIVE" && !/@exitadvocates\.com$/i.test(me_())) { log_("stop", "LIVE refused: script runs as " + me_() + ", not an exitadvocates.com account"); return; }
    scanBounces();
    if (!inSendWindow(Number(Utilities.formatDate(new Date(), "America/Los_Angeles", "H")))) return;
    var props = PropertiesService.getScriptProperties(), tz = "America/Los_Angeles";
    var today = Utilities.formatDate(new Date(), tz, "yyyy-MM-dd");
    var days = JSON.parse(props.getProperty("LIVE_DAYS") || "[]");
    var dayIndex = days.indexOf(today) >= 0 ? days.indexOf(today) : days.length;
    var sentToday = Number(props.getProperty("SENT_" + today) || 0);
    var cap = Math.min(capForDay(dayIndex, Number(s.DAILY_CAP) || 0) - sentToday, 60, Math.max(0, MailApp.getRemainingDailyQuota() - 20));
    var sh = tab_("List", []), v = sh.getDataRange().getValues(), rows = [];
    for (var i = 1; i < v.length; i++) rows.push({ email: v[i][0], first: v[i][1], last: v[i][2], status: v[i][3] });
    var pick = pickRows(rows, suppressed_(), Math.max(0, cap), clients_());
    pick.skipped.forEach(function (k) { sh.getRange(k.i + 2, 4, 1, 3).setValues([["Skipped", new Date(), k.why]]); });
    if (cap <= 0 || !pick.picked.length) { log_("idle", "cap left " + cap + ", rows waiting " + pick.picked.length); return; }
    var n = 0;
    pick.picked.forEach(function (idx) {
      var r = rows[idx], to = normEmail(r.email), u = s.WEBAPP_URL + "?u=" + token_(to), body = renderBody(r, s, u);
      if (mode === "LIVE") { GmailApp.sendEmail(to, s.SUBJECT, body, { name: s.FROM_NAME, htmlBody: renderHtml(r, s, u) }); sh.getRange(idx + 2, 4, 1, 2).setValues([["Sent", new Date()]]); n++; }
      else sh.getRange(idx + 2, 6).setValue("DRYRUN would send " + today);
    });
    if (mode === "LIVE") {
      if (days.indexOf(today) < 0) { days.push(today); props.setProperty("LIVE_DAYS", JSON.stringify(days)); }
      props.setProperty("SENT_" + today, String(sentToday + n));
    }
    log_(mode === "LIVE" ? "sent" : "dryrun", (mode === "LIVE" ? n : pick.picked.length) + " rows, day " + (dayIndex + 1) + ", cap today " + capForDay(dayIndex, Number(s.DAILY_CAP) || 0));
  } finally { lock.releaseLock(); }
}

// Copies email, first_name and last_name from the tab "Master" into List, skipping blanks, bad addresses and
// addresses already on List. Then deletes the Master tab. Sends nothing.
function loadFromMaster() {
  var ss = ss_(), m = ss.getSheetByName("Master"); if (!m) throw new Error('No tab named "Master". Import the owner CSV into a tab with that name first.');
  var v = m.getDataRange().getValues(), h = v[0].map(function (x) { return String(x).trim().toLowerCase(); });
  var ie = h.indexOf("email"), ifn = h.indexOf("first_name"), il = h.indexOf("last_name");
  if (ie < 0 || il < 0) throw new Error("Master needs columns named email and last_name.");
  var list = tab_("List", ["email", "first_name", "last_name", "status", "sent_at", "note"]), have = {}, cur = list.getDataRange().getValues();
  for (var i = 1; i < cur.length; i++) have[normEmail(cur[i][0])] = true;
  var add = [], bad = 0, dup = 0, cli = 0, cix = clients_();
  if (!cix) throw new Error('No "Clients" tab. Run refreshClients first, so no existing client is loaded.');
  for (var r = 1; r < v.length; r++) {
    var e = normEmail(v[r][ie]); if (!e) continue;
    if (!validEmail(e)) { bad++; continue; }
    if (have[e]) { dup++; continue; }
    if (clientMatch({ email: e, first: ifn < 0 ? "" : v[r][ifn], last: v[r][il] }, cix)) { cli++; continue; }
    have[e] = true; add.push([e, ifn < 0 ? "" : String(v[r][ifn]).trim(), String(v[r][il]).trim()]);
  }
  if (add.length) list.getRange(list.getLastRow() + 1, 1, add.length, 3).setValues(add);
  ss.deleteSheet(m);
  var line = add.length + " added, " + cli + " existing clients left out, " + dup + " duplicates skipped, " + bad + " bad addresses skipped; Master tab deleted";
  log_("loadFromMaster", line); return line;
}

// Reads bounce notices, marks those rows Bounced, suppresses the address, and pauses if too many bounce.
function scanBounces() {
  var threads = GmailApp.search("from:(mailer-daemon OR postmaster) newer_than:3d -label:ea-bounce-read", 0, 100);
  if (!threads.length) return;
  var label = GmailApp.getUserLabelByName("ea-bounce-read") || GmailApp.createLabel("ea-bounce-read"), bad = {};
  threads.forEach(function (t) { t.getMessages().forEach(function (m) { bouncedAddresses(m.getPlainBody()).forEach(function (e) { bad[e] = true; }); }); t.addLabel(label); });
  var sh = tab_("List", []), v = sh.getDataRange().getValues(), hit = 0, recentSent = 0, cutoff = Date.now() - 3 * 864e5;
  for (var i = 1; i < v.length; i++) {
    var e = normEmail(v[i][0]), sentAt = v[i][4] instanceof Date ? v[i][4].getTime() : 0;
    if (sentAt > cutoff) recentSent++;
    if (bad[e] && v[i][3] === "Sent") { sh.getRange(i + 1, 4, 1, 3).setValues([["Bounced", v[i][4], "bounce notice"]]); suppress_(e, "bounced"); hit++; }
  }
  if (hit) log_("bounces", hit + " of about " + recentSent + " recent sends");
  if (recentSent >= 40 && hit / recentSent > BOUNCE_PAUSE) {
    setSetting_("MODE", "PAUSED"); log_("PAUSED", "bounce rate " + Math.round(100 * hit / recentSent) + "%");
    MailApp.sendEmail(me_(), "EA Mailer PAUSED - too many bounces", hit + " of about " + recentSent + " recent sends bounced. Sending is paused. Clean the list, then set MODE back to LIVE on the Settings tab.");
  }
}

// Hourly sends during the day, so 1,000 a day goes out in small groups rather than one burst.
function installTriggers() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === "sendBatch") ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger("sendBatch").timeBased().everyMinutes(30).create();
  log_("triggers", "sendBatch every 30 minutes (up to 60 per run)");
}
function removeTriggers() { ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); }); log_("triggers", "all removed"); }

// Unsubscribe link.
// Unsubscribe page. The removal runs from the page's own script, so a mail security scanner that only
// fetches the link does not unsubscribe the owner; a person who opens it is removed with no extra click.
function doGet(e) {
  var u = String((e && e.parameter && e.parameter.u) || ""), ok = !!emailFromToken_(u), body;
  if (ok) body = '<p id="m">Removing you from the list...</p><p><button id="b" style="font:16px system-ui;padding:10px 18px">Remove me</button></p>' +
    '<script>function go(){google.script.run.withSuccessHandler(function(r){document.getElementById("m").textContent=r==="ok"?' +
    '"You have been removed. You will not receive any more email from Exit Advocates.":"That link is not valid. Reply to the email with the word STOP and you will be removed.";' +
    'document.getElementById("b").style.display="none";}).unsubscribeToken(' + JSON.stringify(u) + ');}document.getElementById("b").onclick=go;go();</script>';
  else body = "<p>That link is not valid. Reply to the email with the word STOP and you will be removed.</p>";
  return HtmlService.createHtmlOutput('<div style="font:18px/1.6 Georgia,serif;max-width:560px;margin:60px auto;padding:0 20px;color:#17233a"><h2 style="font-family:system-ui,sans-serif">Exit Advocates</h2>' + body + "</div>").setTitle("Exit Advocates");
}
function unsubscribeToken(u) { var email = emailFromToken_(u); if (!email) return "invalid"; suppress_(email, "unsubscribed"); log_("unsubscribe", "one address"); return "ok"; }
