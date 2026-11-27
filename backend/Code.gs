/**
 * Exit Advocates intake v1.1 - Apps Script web app, bound to the private Google Sheet "EA Intake".
 * Line: EA. Receives the website form (assets/form.js). For each story it:
 *   1. writes one row with a Case ID (EA-0001, EA-0002 ...),
 *   2. makes a private Drive folder for the case inside the folder "EA Cases",
 *   3. emails the sheet owner, and posts a phone alert through ntfy (Case ID and state only),
 *   4. sends the owner one fixed acknowledgement email, if they gave an email address.
 * Script property NTFY_TOPIC = the ntfy topic name (never put it in the repo). No property = no phone alert.
 * The acknowledgement is NOT sent when this script runs under a rentatwyndham.com account, so that no
 * Exit Advocates email ever comes from the rental business address.
 * Deploy: Deploy > New deployment > Web app, Execute as "Me", access "Anyone".
 */
var FIELDS = ["name","relationship","phone","email","state","best_time","company","location","purchase_date","age_at_sale",
  "salesperson","amount_paid","loan_balance","maintenance_fee","what_told","documents","want",
  "consent_contact","consent_share","consent_quote","page","sent_at"];
var HEADER = ["Case ID","Received (PT)"].concat(FIELDS).concat(["Status","Notes","Case folder","Ack sent",
  "Story draft link","Story consent signed (date)","Story page URL"]);

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var d = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    if (d.website) return out({ ok: true, case_id: "EA-0000" });            // honeypot: pretend success, save nothing
    var name = clean(d.name), told = clean(d.what_told), email = clean(d.email);
    if (!name || told.length < 20 || (!clean(d.phone) && !email) || d.consent_contact !== "Yes")
      return out({ ok: false, error: "missing required fields" });
    lock.waitLock(20000);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheetByName("Intake") || ss.insertSheet("Intake");
    if (sh.getLastRow() === 0) { sh.appendRow(HEADER); sh.setFrozenRows(1); }
    var id = "EA-" + ("0000" + sh.getLastRow()).slice(-4);                    // row 2 is EA-0001
    var now = Utilities.formatDate(new Date(), "America/Los_Angeles", "yyyy-MM-dd HH:mm");
    sh.appendRow([id, now].concat(FIELDS.map(function (k) { return clean(d[k]); })).concat(["New", ""]));
    var row = sh.getLastRow();
    lock.releaseLock();
    // The row is saved. Nothing below may fail the request.
    step(function () { sh.getRange(row, HEADER.indexOf("Case folder") + 1).setValue(caseFolder(id).getUrl()); });
    var me = Session.getEffectiveUser().getEmail();
    step(function () {
      MailApp.sendEmail(me, "EA intake " + id + " - " + (clean(d.state) || "state not given"),
        "A new story was submitted on exitadvocates.com.\n\nCase " + id + "\nReceived " + now + " PT\n\nOpen the sheet: " + ss.getUrl());
    });
    step(function () {
      var topic = PropertiesService.getScriptProperties().getProperty("NTFY_TOPIC");
      if (topic) UrlFetchApp.fetch("https://ntfy.sh/" + encodeURIComponent(topic), { method: "post",
        headers: { Title: "Exit Advocates - new story" }, payload: id + " - " + (clean(d.state) || "state not given"), muteHttpExceptions: true });
    });
    step(function () {
      if (!email || !/^\S+@\S+\.\S+$/.test(email) || /rentatwyndham/i.test(me)) return;
      MailApp.sendEmail({ to: email, name: "Exit Advocates", subject: "We received your story - reference " + id,
        body: "Hello " + name.split(" ")[0] + ",\n\nThank you for telling us what happened. Your reference is " + id + ". Please keep it.\n\n" +
          "John Ellis will read what you wrote and contact you, usually within two business days, at the phone number or email you gave. " +
          "There is nothing you need to do until then, and you do not owe anything.\n\n" +
          "Please do not send documents yet. We will ask for them when we talk.\n\n" +
          "Exit Advocates is not a law firm and does not give legal advice. We do not promise or guarantee any result.\n\n" +
          "John Ellis\nExit Advocates\nhttps://www.exitadvocates.com" });
      sh.getRange(row, HEADER.indexOf("Ack sent") + 1).setValue(now);
    });
    return out({ ok: true, case_id: id });
  } catch (err) {
    console.error(err);
    try { lock.releaseLock(); } catch (x) {}
    return out({ ok: false, error: "server error" });
  }
}
function doGet() { return out({ ok: true, service: "ea-intake", version: "1.1" }); }
function step(fn) { try { fn(); } catch (err) { console.error(err); } }
// One private folder per case, inside "EA Cases" (made on first use; its id is remembered in a script property).
function caseFolder(id) {
  var props = PropertiesService.getScriptProperties(), parent = null, pid = props.getProperty("CASES_FOLDER_ID");
  if (pid) { try { parent = DriveApp.getFolderById(pid); } catch (err) { parent = null; } }
  if (!parent) { parent = DriveApp.createFolder("EA Cases"); props.setProperty("CASES_FOLDER_ID", parent.getId()); }
  return parent.createFolder(id);
}
// Run this once from the editor (Run > authorize) so every permission is granted before the first real story.
function authorize() { caseFolder("EA-SETUP-TEST").setTrashed(true); MailApp.getRemainingDailyQuota(); UrlFetchApp.fetch("https://ntfy.sh/", { muteHttpExceptions: true }); SpreadsheetApp.getActiveSpreadsheet(); return "ok"; }
// Text only, capped, and never a formula.
function clean(v) { v = String(v == null ? "" : v).trim().slice(0, 5000); return /^[=+\-@]/.test(v) ? "'" + v : v; }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
