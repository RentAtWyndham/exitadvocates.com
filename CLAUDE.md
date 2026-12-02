# exitadvocates.com - notes for Claude Code
Line: EA (Exit Advocates), owner John Ellis. Static site on GitHub Pages, custom domain www.exitadvocates.com, HTTPS enforced.
EA work is tracked on the Google Sheet "EA Discussion Board" (Drive, RAW Team Hub). Read it before starting; post what changed before ending.

## How the site is built
- All page text lives in `build.py`. Edit it, run `python3 build.py`, commit the generated `.html` files with it. Never hand-edit a generated page.
- `build.py` stops if a page is assembled wrongly. When you replace text in it by script, match a unique string and check the count is 1
  (a loose replace once emptied the public record page for hours).
- A push to `main` is the deploy. Pages settings (custom domain, Enforce HTTPS) can only be changed in the GitHub settings page by John or
  his browser agent - removing the `CNAME` file detaches the domain and adding it back does NOT re-attach it. Do not touch `CNAME`.
- Settings a non-coder may change: `assets/site.js` (contact email and phone) and `assets/testimonials.json`.

## Copy rules (John, settled)
No guarantee; no promise of cancellation, refund, money recovery or credit protection; no legal advice; never tell an owner to stop
paying; no developer logos; write every page as if it will be a court exhibit. Not on the site: any journalist, filming or undercover
work; donations; other exit companies by name; any owner's story or name without a signed "EA Story Publication Consent".
Public-record entries are summaries of sources read in full, with the company's response and a link.

## Intake
- `assets/form.js` posts to the Apps Script web app in `backend/Code.gs`, bound to the private Sheet "EA Intake" (John's account).
  Paths: Owner, Insider (may be anonymous), Testimonial. Each report: sheet row with Case ID, Drive folder, email + ntfy alert,
  acknowledgement from the Exit Advocates address. `dailyCheck()` posts one line every morning; silence means it is broken.
- Changing `backend/Code.gs` is not live until John's browser agent pastes it and edits the existing deployment to a new version
  (same /exec URL). Bump `VERSION`; `doGet` reports it. Run `node backend/code_test.js` first.
- Before any live test submission, post a TEST TRAFFIC row on the EA board; name the test "TEST - ignore"; mark its row Status TEST after.
- `backend/Mailer.gs` (owner outreach) is built and OFF. Turning it on is John's decision: it starts in DRYRUN and John sets LIVE himself.

## Privacy
Case IDs on boards and in commits, never an owner's name or contact details. The ntfy topic name is a secret: never in this repo.

## Paths added after launch
- Petition: `/petition` posts to the same intake with path `Petition` (name, email, state, permission). No alert or case folder per
  signature; `?count=petition` on the web app returns the total; the page shows it from 25 up; the daily check reports it.
- Owner outreach: `backend/Mailer.gs`, installed in the private Sheet "EA Mailer" under the Exit Advocates Workspace mailbox. HTML letter
  with both logos, greeting "Dear <Last name> family,", links to both sites. Ramp 50/100/200/400 then DAILY_CAP. Settings tab holds MODE
  (DRYRUN / LIVE / PAUSED), DAILY_CAP, POSTAL_ADDRESS, WEBAPP_URL. Only John sets LIVE and runs `installTriggers`.
  Someone upset or asking to stop: add the address to the Suppress tab with the reason (and a call-back date if John will phone them).
  An unsubscribe is permanent for email.
- John's decision 2026-11-28: Exit Advocates and the rental business are one funnel. The outreach letter and its signature may link to the
  rental site; the site's own pages still follow the copy rules above.
- Existing clients are never emailed (John 2026-12-02). The EA Mailer keeps a "Clients" tab, rebuilt by `refreshClients()` from the
  sheets named in Settings CLIENT_SOURCES (ids live only in the private sheet, never in this public repo). `loadFromMaster` refuses to run
  without it and leaves clients out; `sendBatch` also skips any client. Run `refreshClients` before every new list load.
- Logo: `assets/img/logo-mark.svg` (source), PNGs rendered from it; `assets/favicon.svg`.
- Run `node backend/code_test.js` and `node backend/mailer_test.js` before pushing a backend change. A changed script is live only after
  John's browser agent pastes it (GitHub's raw link can lag a push by about 5 minutes - have the agent check the version line).
