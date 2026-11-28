// Exit Advocates site settings. Edit ONLY the two values below, and assets/testimonials.json.
var CONTACT_EMAIL = "exitadvocates@gmail.com";   // public email, shown on About, Terms and Privacy once it is confirmed to work
var CONTACT_PHONE = "(510) 426-6367";   // public phone number, for example "(555) 555-0100"
(function () {
  var parts = [];
  if (CONTACT_PHONE) parts.push('call <a href="tel:' + CONTACT_PHONE.replace(/[^0-9+]/g, "") + '">' + CONTACT_PHONE + "</a>");
  if (CONTACT_EMAIL) parts.push('email <a href="mailto:' + CONTACT_EMAIL + '">' + CONTACT_EMAIL + "</a>");
  if (parts.length) [].forEach.call(document.querySelectorAll("[data-contact]"), function (el) {
    el.innerHTML = parts.join(", or ") + ', or use the <a href="/tell-your-story">form on this site</a>';
  });
  // Testimonials: assets/testimonials.json is a list of {"quote": "...", "name": "First name and last initial", "place": "City, ST", "photo": "/assets/img/file.jpg" (optional)}.
  var box = document.getElementById("testimonial-list");
  if (!box) return;
  fetch("/assets/testimonials.json").then(function (r) { return r.json(); }).then(function (list) {
    if (!list || !list.length) return;
    list.forEach(function (t) {
      var card = document.createElement("div"); card.className = "card";
      var q = document.createElement("blockquote"); q.textContent = "“" + t.quote + "”";
      var c = document.createElement("cite"); c.textContent = t.name + (t.place ? ", " + t.place : "");
      if (t.photo) { var im = document.createElement("img"); im.src = t.photo; im.alt = t.name; im.className = "t-photo"; im.loading = "lazy"; card.appendChild(im); }
      card.appendChild(q); card.appendChild(c); box.appendChild(card);
    });
    document.getElementById("testimonials").hidden = false;
  }).catch(function () {});
})();
