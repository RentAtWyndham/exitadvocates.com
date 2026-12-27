// Exit Advocates intake form. Posts JSON to the Apps Script web app in backend/Code.gs.
// Set ENDPOINT to the web app URL (ends in /exec). While it is empty the form refuses to send, so nothing is lost silently.
var ENDPOINT = "https://script.google.com/macros/s/AKfycbz3bysZwwWf1mXgRoU6RoRP-ZSTjcoIG1U9OhZleE7_9jpIpBsY2ZmD8tle9hyUGx0a/exec";
(function () {
  var form = document.getElementById("intake"), msg = document.getElementById("form-msg");
  if (!form) return;
  var btn = form.querySelector("button[type=submit]");
  // The message sits next to the box that needs it; with no box (not connected, send failed) it sits by the button.
  function fail(text, el) {
    var box = el ? (el.type === "checkbox" ? el.closest("label") : el) : btn;
    box.parentNode.insertBefore(msg, box);
    msg.textContent = text;
    if (el) { el.classList.add("invalid"); el.focus({ preventScroll: true }); }
    msg.scrollIntoView({ block: "center" });
  }
  // Warn before leaving the page with something typed and not yet sent.
  var unsent = false;
  form.addEventListener("input", function () { unsent = true; });
  window.addEventListener("beforeunload", function (ev) { if (unsent) { ev.preventDefault(); ev.returnValue = ""; } });
  form.addEventListener("submit", function (ev) {
    ev.preventDefault(); msg.textContent = "";
    [].forEach.call(form.querySelectorAll(".invalid"), function (e) { e.classList.remove("invalid"); });
    var f = form.elements, anon = form.getAttribute("data-anon") === "1";
    var hasContact = !!(f.phone.value.trim() || f.email.value.trim());
    var petition = form.getAttribute("data-mode") === "petition";
    if (!anon && !f.name.value.trim()) return fail("We still need your name. The box to fill in is outlined in red.", f.name);
    if (!anon && !hasContact) return fail("We still need a phone number or an email address. One is enough. The box to fill in is outlined in red.", f.phone);
    if (f.email.value.trim() && !/^\S+@\S+\.\S+$/.test(f.email.value.trim())) return fail("That email address does not look complete. It should look like name@example.com. The box to fix is outlined in red.", f.email);
    if (petition && !f.email.value.trim()) return fail("Please give your email address so we can confirm your signature.", f.email);
    if (petition && !f.state.value) return fail("Please choose your state.", f.state);
    if (petition && !f.consent_petition.checked) return fail("Please tick the box that lets us include your name on the petition.", f.consent_petition);
    if (!petition && f.what_told.value.trim().length < 20) return fail(form.getAttribute("data-told-msg") || "We still need your story. A sentence or two is enough to start. The box to fill in is outlined in red.", f.what_told);
    if (!petition && (!anon || hasContact) && !f.consent_contact.checked) return fail("One thing is left. Please tick the first box under Your permission, so we are allowed to contact you.", f.consent_contact);
    if (!ENDPOINT) return fail("Our form is not connected yet, so your story was not sent. Please try again later.");
    var data = { page: location.pathname, sent_at: new Date().toISOString() };
    [].forEach.call(f, function (el) {
      if (!el.name) return;
      data[el.name] = el.type === "checkbox" ? (el.checked ? "Yes" : "No") : el.value.trim();
    });
    btn.disabled = true; btn.textContent = "Sending. Please keep this page open.";
    fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(data) })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        if (!r || !r.ok) throw new Error((r && r.error) || "not saved");
        document.getElementById("case-id").textContent = r.case_id;
        unsent = false; form.hidden = true; var t = document.getElementById("thanks"); t.hidden = false; t.scrollIntoView({ block: "start" });
      })
      .catch(function () {
        btn.disabled = false; btn.textContent = form.getAttribute("data-button") || "Send my story";
        fail("We could not send this just now. What you typed is still here, so please keep this page open and try again in a minute. If it still does not work, call the number at the bottom of this page.");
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
