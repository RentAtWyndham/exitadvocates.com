/**
 * Exit Advocates intake - Apps Script web app, bound to the private Google Sheet "EA Intake".
 * Line: EA. Receives the website form (assets/form.js), writes one row per case, emails the sheet owner.
 * It sends nothing to the consumer. Deploy: Deploy > New deployment > Web app, Execute as "Me", access "Anyone".
 */
var FIELDS = ["name","relationship","phone","email","state","best_time","company","location","purchase_date","age_at_sale",
  "salesperson","amount_paid","loan_balance","maintenance_fee","what_told","documents","want",
  "consent_contact","consent_share","consent_quote","page","sent_at"];
var HEADER = ["Case ID","Received (PT)"].concat(FIELDS).concat(["Status","Notes"]);

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var d = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    if (d.website) return out({ ok: true, case_id: "EA-0000" });            // honeypot: pretend success, save nothing
    var name = clean(d.name), told = clean(d.what_told);
    if (!name || told.length < 20 || (!clean(d.phone) && !clean(d.email)) || d.consent_contact !== "Yes")
      return out({ ok: false, error: "missing required fields" });
    lock.waitLock(20000);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheetByName("Intake") || ss.insertSheet("Intake");
    if (sh.getLastRow() === 0) { sh.appendRow(HEADER); sh.setFrozenRows(1); }
    var id = "EA-" + ("0000" + sh.getLastRow()).slice(-4);                    // row 2 is EA-0001
    var now = Utilities.formatDate(new Date(), "America/Los_Angeles", "yyyy-MM-dd HH:mm");
    sh.appendRow([id, now].concat(FIELDS.map(function (k) { return clean(d[k]); })).concat(["New", ""]));
    lock.releaseLock();
    try {
      MailApp.sendEmail(Session.getEffectiveUser().getEmail(), "EA intake " + id + " - " + (clean(d.state) || "state not given"),
        "A new story was submitted on exitadvocates.com.\n\nCase " + id + "\nReceived " + now + " PT\n\nOpen the sheet: " + ss.getUrl());
    } catch (mailErr) { console.error(mailErr); }                              // the row is saved even if the alert fails
    return out({ ok: true, case_id: id });
  } catch (err) {
    console.error(err);
    try { lock.releaseLock(); } catch (x) {}
    return out({ ok: false, error: "server error" });
  }
}
function doGet() { return out({ ok: true, service: "ea-intake" }); }
// Text only, capped, and never a formula.
function clean(v) { v = String(v == null ? "" : v).trim().slice(0, 5000); return /^[=+\-@]/.test(v) ? "'" + v : v; }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
