// Exit Advocates intake form. Posts JSON to the Apps Script web app in backend/Code.gs.
// Set ENDPOINT to the web app URL (ends in /exec). While it is empty the form refuses to send, so nothing is lost silently.
var ENDPOINT = "https://script.google.com/macros/s/AKfycbz3bysZwwWf1mXgRoU6RoRP-ZSTjcoIG1U9OhZleE7_9jpIpBsY2ZmD8tle9hyUGx0a/exec";
(function () {
  var form = document.getElementById("intake"), msg = document.getElementById("form-msg");
  if (!form) return;
  var btn = form.querySelector("button[type=submit]");
  function fail(text, el) { msg.textContent = text; if (el) { el.classList.add("invalid"); el.focus(); } msg.scrollIntoView({ block: "center" }); }
  form.addEventListener("submit", function (ev) {
    ev.preventDefault(); msg.textContent = "";
    [].forEach.call(form.querySelectorAll(".invalid"), function (e) { e.classList.remove("invalid"); });
    var f = form.elements, anon = form.getAttribute("data-anon") === "1";
    var hasContact = !!(f.phone.value.trim() || f.email.value.trim());
    if (!anon && !f.name.value.trim()) return fail("Please tell us your name.", f.name);
    if (!anon && !hasContact) return fail("Please give us a phone number or an email address so we can reach you.", f.phone);
    if (f.email.value.trim() && !/^\S+@\S+\.\S+$/.test(f.email.value.trim())) return fail("That email address does not look complete. Please check it.", f.email);
    if (f.what_told.value.trim().length < 20) return fail(form.getAttribute("data-told-msg") || "Please tell us, in a sentence or two, what you were told that turned out not to be true.", f.what_told);
    if ((!anon || hasContact) && !f.consent_contact.checked) return fail("Please tick the first permission box so we are allowed to contact you.", f.consent_contact);
    if (!ENDPOINT) return fail("Our form is not connected yet, so your story was not sent. Please try again later.");
    var data = { page: location.pathname, sent_at: new Date().toISOString() };
    [].forEach.call(f, function (el) {
      if (!el.name) return;
      data[el.name] = el.type === "checkbox" ? (el.checked ? "Yes" : "No") : el.value.trim();
    });
    btn.disabled = true; btn.textContent = "Sending...";
    fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(data) })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        if (!r || !r.ok) throw new Error((r && r.error) || "not saved");
        document.getElementById("case-id").textContent = r.case_id;
        form.hidden = true; var t = document.getElementById("thanks"); t.hidden = false; t.scrollIntoView({ block: "start" });
      })
      .catch(function () {
        btn.disabled = false; btn.textContent = form.getAttribute("data-button") || "Send my story";
        fail("We could not save your story just now. Nothing was lost on this page. Please try again in a minute.");
      });
  });
})();
