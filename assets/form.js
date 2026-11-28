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
    var petition = form.getAttribute("data-mode") === "petition";
    if (!anon && !f.name.value.trim()) return fail("Please tell us your name.", f.name);
    if (!anon && !hasContact) return fail("Please give us a phone number or an email address so we can reach you.", f.phone);
    if (f.email.value.trim() && !/^\S+@\S+\.\S+$/.test(f.email.value.trim())) return fail("That email address does not look complete. Please check it.", f.email);
    if (petition && !f.email.value.trim()) return fail("Please give your email address so we can confirm your signature.", f.email);
    if (petition && !f.state.value) return fail("Please choose your state.", f.state);
    if (petition && !f.consent_petition.checked) return fail("Please tick the box that lets us include your name on the petition.", f.consent_petition);
    if (!petition && f.what_told.value.trim().length < 20) return fail(form.getAttribute("data-told-msg") || "Please tell us, in a sentence or two, what you were told that turned out not to be true.", f.what_told);
    if (!petition && (!anon || hasContact) && !f.consent_contact.checked) return fail("Please tick the first permission box so we are allowed to contact you.", f.consent_contact);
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
// Petition page: show how many people have signed, once there are enough to be worth showing.
(function () {
  var el = document.getElementById("petition-count");
  if (!el || !ENDPOINT) return;
  fetch(ENDPOINT + "?count=petition").then(function (r) { return r.json(); }).then(function (r) {
    if (r && r.ok && r.count >= 25) { el.textContent = Number(r.count).toLocaleString("en-US") + " people have signed."; el.hidden = false; }
  }).catch(function () {});
})();
