/**
 * Exit Advocates intake v1.5 - Apps Script web app, bound to the private Google Sheet "EA Intake".
 * Line: EA. Receives the website forms (assets/form.js). Three paths, told apart by the "path" field:
 *   Owner       - owners and people who attended a sales presentation (name and a way to reach them required)
 *   Insider     - current or former sales staff; may be anonymous (no name or contact required)
 *   Testimonial - a few words about working with John
 *   Petition    - a signature on the petition (name, email, state and permission; no alert and no case folder per signature)
 * For each report it: writes one row with a Case ID (EA-0001 ...), makes a private Drive folder for the case
 * inside "EA Cases", emails the sheet owner, posts a phone alert through ntfy (Case ID, path and state only),
 * and sends one fixed acknowledgement email if an email address was given.
 * dailyCheck() runs once a day: is the site up, is the form up, is any report waiting more than 24 hours.
 * It always posts one line, so silence means the check itself is broken.
 *
 * Script property NTFY_TOPIC = the ntfy topic name (never put it in the repo). No property = no phone alert.
 * The acknowledgement is sent FROM the Exit Advocates address when the account that runs this script has it as a
 * Gmail "Send mail as" address. Without that, it is NOT sent from a rentatwyndham.com account at all.
 * Deploy: Deploy > Manage deployments > edit > New version (keeps the same /exec URL). Run installDailyCheck() once.
 */
var VERSION = "1.5";
var SITE = "https://www.exitadvocates.com";
var FIELDS = ["path","name","relationship","phone","email","state","best_time","company","location","event_type","purchase_date",
  "age_at_sale","salesperson","manager","ownership_level","amount_paid","amount_financed","loan_balance","maintenance_fee",
  "what_told","contract_says","documents","witnesses","complained_to_company","filed_with_regulator","want",
  "role","years_worked","still_employed","training",
  "city","consent_contact","consent_share","consent_attorney","consent_quote","consent_petition","page","sent_at"];
var HEADER = ["Case ID","Received (PT)"].concat(FIELDS).concat(["Status","Notes","Case folder","Ack sent","Practice tags",
  "Follow-up by","Story draft link","Story consent signed (date)","Story page URL"]);
var TAGS = ["Resale value claim","Rent it to cover the fees claim","Investment or appreciation claim","Fake urgency / today only",
  "Upgrade to fix a problem","Upgrade to lower or stop fees","Maintenance fees misstated","Buyback or trade-in promise",
  "Rescission period hidden or discouraged","Availability / booking misrepresented","Credit card opened at the table",
  "Paperwork rushed or not explained","Elderly or impaired buyer","Told to initial without reading","Owner update that was a sales pitch",
  "Promise not in the contract"];

// ---------- pure helpers (covered by backend/code_test.js) ----------
// Text only, capped, and never a formula. The story boxes get a longer cap (a Sheets cell holds 50,000).
var LONG = { what_told: 40000, documents: 40000, want: 40000 };
var SPAM_STATUS = "CHECK - possible spam";
function clean(v, max) { v = String(v == null ? "" : v).trim().slice(0, max || 5000); return /^[=+\-@]/.test(v) ? "'" + v : v; }
// A filled hidden "website" box is usually a bot, but it can be a real person's autofill, so the report is kept and marked.
function statusOf(d) { return d.website ? SPAM_STATUS : pathOf(d) === "Petition" ? "Signed" : "New"; }
function pathOf(d) { var p = clean(d.path) || (clean(d.relationship) === "Testimonial" ? "Testimonial" : "Owner"); return /^insider$/i.test(p) ? "Insider" : /^testimonial$/i.test(p) ? "Testimonial" : /^petition$/i.test(p) ? "Petition" : "Owner"; }
// Returns "" when the report can be saved, or the reason it cannot.
function problem(d) {
  var path = pathOf(d);
  if (path === "Petition") {
    if (!clean(d.name)) return "name is missing";
    if (!/^\S+@\S+\.\S+$/.test(clean(d.email))) return "email is missing";
    if (!clean(d.state)) return "state is missing";
    if (d.consent_petition !== "Yes") return "permission to add the name to the petition is missing";
    return "";
  }
  if (clean(d.what_told).length < 20) return "the main account is missing or too short";
  if (path === "Insider") return "";
  if (!clean(d.name)) return "name is missing";
  if (!clean(d.phone) && !clean(d.email)) return "no phone or email";
  if (d.consent_contact !== "Yes") return "permission to contact is missing";
  return "";
}
// Puts a report into the order of whatever header the sheet has, so old sheets keep working.
function rowFor(header, values) { return header.map(function (h) { return h in values ? values[h] : ""; }); }
function missingColumns(header) { return HEADER.filter(function (h) { return header.indexOf(h) < 0; }); }
// Who the acknowledgement goes out from. Never the rental address.
function ackSender(aliases, me) {
  var a = (aliases || []).filter(function (x) { return /^exitadvocates@gmail\.com$|@exitadvocates\.com$/i.test(String(x).trim()); })[0];
  if (a) return { send: true, from: String(a).trim() };
  if (/rentatwyndham/i.test(String(me))) return { send: false, from: "" };
  return { send: true, from: "" };
}
function ageHours(received, now) {
  var t = Object.prototype.toString.call(received) === "[object Date]" ? received.getTime() : Date.parse(String(received).replace(" ", "T"));
  return isNaN(t) ? 0 : (now.getTime() - t) / 36e5;
}

// ---------- web app ----------
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var d = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    var why = problem(d); if (why) return out({ ok: false, error: "missing required fields" });
    var path = pathOf(d), email = clean(d.email), name = clean(d.name) || (path === "Insider" ? "Anonymous" : "");
    lock.waitLock(20000);
    var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = sheet_(ss), header = header_(sh);
    var id = "EA-" + ("0000" + sh.getLastRow()).slice(-4);                    // row 2 is EA-0001
    var now = new Date(), stamp = Utilities.formatDate(now, "America/Los_Angeles", "yyyy-MM-dd HH:mm");
    var petition = path === "Petition", spam = !!d.website;
    var v = { "Case ID": id, "Received (PT)": stamp, "Status": statusOf(d),
      "Follow-up by": petition ? "" : Utilities.formatDate(new Date(now.getTime() + 24 * 36e5), "America/Los_Angeles", "yyyy-MM-dd HH:mm") };
    FIELDS.forEach(function (k) { v[k] = clean(d[k], LONG[k]); }); v.path = path; v.name = name;
    sh.appendRow(rowFor(header, v));
    var row = sh.getLastRow();
    lock.releaseLock();
    // The row is saved. Nothing below may fail the request.
    if (petition) step(function () { CacheService.getScriptCache().remove("petition_count"); });
    if (!petition) step(function () { sh.getRange(row, header.indexOf("Case folder") + 1).setValue(caseFolder(id).getUrl()); });
    var me = Session.getEffectiveUser().getEmail(), label = id + " - " + path + " - " + (clean(d.state) || "state not given") + (spam ? " - " + SPAM_STATUS : "");
    if (!petition) step(function () { MailApp.sendEmail(me, "EA intake " + label, "A new report was submitted on exitadvocates.com.\n\nCase " + id + " (" + path + ")\nReceived " + stamp + " PT\n\nOpen the sheet: " + ss.getUrl()); });
    if (!petition) step(function () { notify_("Exit Advocates - new report", label); });
    step(function () {
      if (spam || !email || !/^\S+@\S+\.\S+$/.test(email)) return;       // never email an address a bot may have typed
      var who = ackSender(GmailApp.getAliases(), me); if (!who.send) return;
      var opts = { name: "John Ellis - Exit Advocates" }; if (who.from) { opts.from = who.from; opts.replyTo = who.from; }
      var hello = "Hello" + (name && name !== "Anonymous" ? " " + name.split(" ")[0] : "") + ",\n\n";
      if (petition) GmailApp.sendEmail(email, "Thank you for signing - reference " + id,
        hello + "Thank you for adding your name to the petition. Your reference is " + id + ".\n\n" +
          "Your name, city and state will be included when the petition is delivered to state attorneys general, federal agencies and lawmakers. " +
          "To take your name off, reply to this email at any time.\n\n" +
          "If you also have a story of your own, telling it is the most powerful thing you can do: " + SITE + "/tell-your-story\n\n" +
          "Please share the petition with anyone who should sign it: " + SITE + "/petition\n\n" +
          "John Ellis\nExit Advocates\n" + SITE, opts);
      else GmailApp.sendEmail(email, "We received your report - reference " + id,
        "Hello" + (name && name !== "Anonymous" ? " " + name.split(" ")[0] : "") + ",\n\nThank you for telling us what happened. Your reference is " + id + ". Please keep it.\n\n" +
          "John Ellis will read what you wrote and contact you, usually within two business days, at the phone number or email you gave. " +
          "There is nothing you need to do until then, and you do not owe anything.\n\n" +
          "Please do not send documents yet. We will ask for them when we talk.\n\n" +
          "Exit Advocates is not a law firm and does not give legal advice. We do not promise or guarantee any result.\n\n" +
          "John Ellis\nExit Advocates\n" + SITE, opts);
      sh.getRange(row, header.indexOf("Ack sent") + 1).setValue(stamp + (who.from ? " from " + who.from : ""));
    });
    return out({ ok: true, case_id: id });
  } catch (err) {
    console.error(err);
    try { lock.releaseLock(); } catch (x) {}
    return out({ ok: false, error: "server error" });
  }
}
function doGet(e) {
  if (e && e.parameter && e.parameter.count === "petition") return out({ ok: true, count: petitionCount_() });
  return out({ ok: true, service: "ea-intake", version: VERSION });
}
// Signatures so far (rows on the Petition path that are not tests). Remembered for 5 minutes.
function countPetition(values, header) {
  var iP = header.indexOf("path"), iS = header.indexOf("Status"), n = 0; if (iP < 0) return 0;
  for (var i = 1; i < values.length; i++) if (values[i][iP] === "Petition" && values[i][iS] !== "TEST" && values[i][iS] !== SPAM_STATUS) n++;
  return n;
}
function petitionCount_() {
  var c = CacheService.getScriptCache(), hit = c.get("petition_count"); if (hit !== null) return Number(hit);
  var sh = sheet_(SpreadsheetApp.getActiveSpreadsheet()), n = countPetition(sh.getDataRange().getValues(), header_(sh));
  c.put("petition_count", String(n), 300); return n;
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function step(fn) { try { fn(); } catch (err) { console.error(err); } }

function sheet_(ss) { var sh = ss.getSheetByName("Intake") || ss.insertSheet("Intake"); if (sh.getLastRow() === 0) { sh.appendRow(HEADER); sh.setFrozenRows(1); } return sh; }
// Reads the header and adds any column this version needs that the sheet does not have yet.
function header_(sh) {
  var header = sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0].map(String), add = missingColumns(header);
  if (add.length) { sh.getRange(1, header.length + 1, 1, add.length).setValues([add]); header = header.concat(add); }
  return header;
}
function notify_(title, text, urgent) {
  var topic = PropertiesService.getScriptProperties().getProperty("NTFY_TOPIC"); if (!topic) return false;
  var h = { Title: title }; if (urgent) h.Priority = "high";
  UrlFetchApp.fetch("https://ntfy.sh/" + encodeURIComponent(topic), { method: "post", headers: h, payload: text, muteHttpExceptions: true });
  return true;
}
// One private folder per case, inside "EA Cases" (made on first use; its id is remembered in a script property).
function caseFolder(id) {
  var props = PropertiesService.getScriptProperties(), parent = null, pid = props.getProperty("CASES_FOLDER_ID");
  if (pid) { try { parent = DriveApp.getFolderById(pid); } catch (err) { parent = null; } }
  if (!parent) { parent = DriveApp.createFolder("EA Cases"); props.setProperty("CASES_FOLDER_ID", parent.getId()); }
  return parent.createFolder(id);
}

// ---------- daily check ----------
function dailyCheck() {
  var bad = [], ss = SpreadsheetApp.getActiveSpreadsheet(), sh = sheet_(ss), header = header_(sh), now = new Date();
  [["site", SITE + "/"], ["owner form", SITE + "/tell-your-story"], ["insider form", SITE + "/insider-report"]].forEach(function (p) {
    try { var r = UrlFetchApp.fetch(p[1], { muteHttpExceptions: true, followRedirects: true }); if (r.getResponseCode() !== 200 || r.getContentText().indexOf("Exit Advocates") < 0) bad.push(p[0] + " returned " + r.getResponseCode()); }
    catch (err) { bad.push(p[0] + " could not be reached"); }
  });
  var v = sh.getDataRange().getValues(), iS = header.indexOf("Status"), iR = header.indexOf("Received (PT)"), iId = header.indexOf("Case ID"), waiting = [], fresh = 0;
  for (var i = 1; i < v.length; i++) {
    var age = ageHours(v[i][iR], now);
    if (age > 0 && age <= 24 && v[i][iS] !== "TEST" && v[i][iS] !== "Signed") fresh++;
    if (v[i][iS] === "New" && age > 24) waiting.push(v[i][iId]);
  }
  if (waiting.length) bad.push(waiting.length + " report(s) waiting more than 24 hours: " + waiting.slice(0, 10).join(", "));
  var line = bad.length ? "PROBLEM - " + bad.join("; ") : "OK - site up, forms up, nothing waiting over 24 hours. New reports in the last 24 hours: " + fresh + ". Petition signatures so far: " + countPetition(v, header) + ".";
  var sent = false; try { sent = notify_("Exit Advocates daily check", line, bad.length > 0); } catch (err) { sent = false; }
  if (bad.length || !sent) MailApp.sendEmail(Session.getEffectiveUser().getEmail(), "EA daily check - " + (bad.length ? "PROBLEM" : "OK (phone alert not sent)"), line + "\n\n" + ss.getUrl());
  return line;
}
// Run once from the editor. Sets the daily check for about 8 AM Pacific and makes the Tags tab.
function installDailyCheck() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === "dailyCheck") ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger("dailyCheck").timeBased().atHour(8).everyDays(1).inTimezone("America/Los_Angeles").create();
  var ss = SpreadsheetApp.getActiveSpreadsheet(); header_(sheet_(ss));
  var t = ss.getSheetByName("Tags") || ss.insertSheet("Tags");
  if (t.getLastRow() === 0) { t.appendRow(["Practice tags - copy the ones that fit into the 'Practice tags' column, separated by semicolons"]); TAGS.forEach(function (x) { t.appendRow([x]); }); }
  return dailyCheck();
}
// Run this once from the editor (Run > authorize) so every permission is granted before the first real story.
function authorize() { GmailApp.getAliases(); caseFolder("EA-SETUP-TEST").setTrashed(true); MailApp.getRemainingDailyQuota(); UrlFetchApp.fetch("https://ntfy.sh/", { muteHttpExceptions: true }); SpreadsheetApp.getActiveSpreadsheet(); return "ok"; }
