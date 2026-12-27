#!/usr/bin/env python3
"""Builds the Exit Advocates static site. Edit the text here, run `python3 build.py`, commit the output.
Line: EA. Copy rules: no guarantee or promise of any result, not a law firm, never tell an owner to stop paying,
no rental-business mentions."""
import pathlib, datetime, json
ROOT = pathlib.Path(__file__).parent
SITE = "https://www.exitadvocates.com"
EFFECTIVE = "November 27, 2026"
CONTACT_EMAIL = ""   # set when the mailbox is confirmed, e.g. "help@exitadvocates.com"
PHONE = ""           # set when John picks the public number
BOOKING_URL = "https://calendar.app.google/EWQo5jpxF4vAendF6"   # Google Calendar booking page: 30-minute phone calls, 10 AM to 9 PM Pacific

NAV = [("/", "Home"), ("/how-it-works", "How it works"), ("/whistleblowers-and-complaints", "Whistle Blowers and Complaints"), ("/stories", "Stories"), ("/about", "About"), ("/tell-your-story", "Tell us what happened")]

def contact_line():
    # assets/site.js adds the email and phone here once they are set in that file.
    return '<span data-contact>use the <a href="/tell-your-story">form on this site</a></span>'

def page(slug, title, desc, body, cta=True, noindex=False, ld=None):
    assert isinstance(cta, bool) and isinstance(noindex, bool) and (ld is None or isinstance(ld, dict)) and "<h1" in body and len(title) > 12, "bad page() call: " + slug
    nav = "".join(f'<a href="{h}"{" class=\"btn small\"" if h=="/tell-your-story" else ""}>{t}</a>' for h, t in NAV)
    canon = SITE + ("/" if slug == "index" else "/" + slug)
    band = '''<section class="band"><div class="wrap"><h2>Tell us what happened</h2>
<p>It takes about ten minutes. There is no charge to tell us your story, and no obligation.</p>
<p><a class="btn" href="/tell-your-story">Start here</a></p></div></section>''' if cta else ""
    html = f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title><meta name="description" content="{desc}">
<link rel="canonical" href="{canon}"><link rel="stylesheet" href="/assets/style.css">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><link rel="icon" type="image/png" sizes="32x32" href="/assets/img/icon-32.png"><link rel="apple-touch-icon" href="/assets/img/icon-180.png">{"<meta name=robots content=noindex>" if noindex else ""}
{("<script type=application/ld+json>"+json.dumps(ld)+"</script>") if ld else ""}<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:type" content="website"><meta property="og:image" content="{SITE}/assets/img/social-card.png"><meta property="og:site_name" content="Exit Advocates"><meta name="twitter:card" content="summary_large_image"><meta property="og:url" content="{canon}">
</head><body>
<a class="skip" href="#main">Skip to content</a>
<header><div class="wrap head"><a class="brand" href="/"><img src="/assets/img/logo-mark.svg" width="40" height="40" alt=""><em>Exit <span>Advocates</span></em></a><nav aria-label="Main">{nav}</nav></div></header>
<main id="main">{body}</main>
{band}
<footer><div class="wrap">
<p class="disc"><strong>Exit Advocates is not a law firm and does not give legal advice.</strong> We do not promise or guarantee that any timeshare contract will be cancelled, that any money will be refunded, or any other result. We are independent and are not affiliated with any timeshare company. You remain responsible for your contract and your payments unless the company you owe releases you in writing.</p>
<p class="foot-links"><a href="/how-it-works">How it works</a> · <a href="/stories">Stories</a> · <a href="/public-record">The public record</a> · <a href="/whistleblowers-and-complaints">Whistle Blowers and Complaints</a> · <a href="/petition">Sign the petition</a> · <a href="/wyndham-timeshare-complaints">File a complaint</a> · <a href="/timeshare-sales-whistleblowers">For sales employees</a> · <a href="/about">About</a> · <a href="/tell-your-story">Tell us what happened</a> · <a href="/terms">Terms and Conditions</a> · <a href="/privacy">Privacy</a></p>
<p class="foot-contact">Exit Advocates · Costa Mesa, California · <a href="tel:+15104266367">(510) 426-6367</a> · <a href="mailto:exitadvocates@gmail.com">exitadvocates@gmail.com</a></p>
<p class="small">© {datetime.date.today().year} Exit Advocates</p>
</div></footer>
<script src="/assets/site.js" defer></script>
</body></html>'''
    out = ROOT / f"{slug}.html"; out.parent.mkdir(exist_ok=True); out.write_text(html)

# ---------------------------------------------------------------- Home
page("index", "Exit Advocates - Timeshare owner complaints, stories and the public record",
 "Were you misled when you bought a Wyndham or other timeshare? Tell your story in your own words, file a complaint that counts, and read the public record of timeshare sales practices.",
'''<section class="hero"><div class="wrap hero-grid"><div>
<h1>Were you told something that was not true when you bought your timeshare?</h1>
<p class="lead">You are not alone, and you are not foolish. We help owners who were misled put what happened into a clear, factual complaint, in their own words, addressed to the people at the top of the company.</p>
<p><a class="btn" href="/tell-your-story">Tell my story</a> <a class="btn ghost" href="/insider-report">I work in timeshare sales</a> <a class="btn ghost" href="/petition">Sign the petition</a></p>
<p class="note">No charge to tell us your story. No pressure. No promises we cannot keep.</p>
</div><img class="hero-img" src="/assets/img/couple-swing.jpg" width="1000" height="678" alt="An older couple smiling at each other beside a garden swing"></div></section>

<section class="alt"><div class="wrap">
<h2>Three ways to help. Pick one.</h2>
<div class="cards">
<div class="card"><h3>I bought a timeshare</h3>
<p>Tell us what you were told and what happened afterward, in your own words. About ten minutes, no charge.</p>
<p><a class="btn" href="/tell-your-story">Tell my story</a></p></div>
<div class="card"><h3>I work, or used to work, in timeshare sales</h3>
<p>Tell us how the presentation is run and what you saw. You may give your name or leave it out.</p>
<p><a class="btn" href="/insider-report">Make an insider report</a></p></div>
<div class="card"><h3>I want to add my name</h3>
<p>Sign the petition asking state attorneys general, federal agencies and Congress to investigate how timeshares are sold. It takes one minute.</p>
<p><a class="btn" href="/petition">Sign the petition</a></p></div>
</div>
<p class="note">Not sure which fits? See <a href="/whistleblowers-and-complaints">Whistle Blowers and Complaints</a> or <a href="/how-it-works">how it works</a>.</p>
</div></section>

<section><div class="wrap">
<h2>Who we help</h2>
<div class="cards">
<div class="card"><h3>Owners who were lied to</h3><p>You bought, or upgraded, because of something a salesperson told you, and it turned out not to be true. You can describe what was said, or you have something that shows it.</p></div>
<div class="card"><h3>Older owners who were taken advantage of</h3><p>You, or your mother or father, were pressured into a purchase late in life that made no sense for your situation. Family members are welcome to contact us with the owner's permission.</p></div>
<div class="card"><h3>Owners who want to be heard</h3><p>Even if we cannot help with your contract, your account matters. With your permission, it can be shared with the regulators and lawmakers who can change the rules.</p></div>
</div></div></section>

<section class="alt"><div class="wrap narrow">
<img class="float-img wide" src="/assets/img/thumbs-up.jpg" width="900" height="567" alt="A man in a suit giving a thumbs up">
<h2>What we do, plainly</h2>
<ul class="ticks">
<li>We listen to what happened and ask the questions that bring out the facts: who said what, when, where, and what you signed because of it.</li>
<li>We help you organize those facts and your documents into a clear written complaint. It is your letter. You review it, you sign it, and you decide whether to send it.</li>
<li>We show you where you can also file your complaint with government agencies, at no cost.</li>
<li>We tell you honestly when we do not think we can help.</li>
</ul>
<h2>What we do not do</h2>
<ul class="crosses">
<li>We are not attorneys and we do not give legal advice.</li>
<li>We do not promise that your contract will be cancelled or that you will get money back. Nobody can honestly promise that.</li>
<li>We do not tell anyone to stop making payments. That decision is yours, and it can have serious consequences.</li>
<li>We do not take every case. We only help where an owner can show us they were misled or taken advantage of.</li>
</ul>
</div></section>

<section id="testimonials" hidden><div class="wrap">
<h2>In owners' words</h2>
<div class="cards" id="testimonial-list"></div>
<p class="note">These are individual owners' own accounts, shared with their permission. Every situation is different, and they are not a promise of any result.</p>
</div></section>

<section><div class="wrap narrow">
<h2>Helping others through self sacrifice</h2>
<p>Exit Advocates is more than a service. It is a group of owners and helpers building a record of what really happens in timeshare sales rooms, told by the people who were there. One story is easy to dismiss as a misunderstanding. The same story, told by hundreds of owners who have never met, is a pattern.</p>
<p>Owners who wish to can have their own story page, in their own words, to share with family, friends and anyone who will listen. Nothing is published until you have read it and agreed to it in writing. <a href="/stories">Read the stories</a>.</p>
<h2>Why your story matters beyond your own contract</h2>
<p>One complaint can be ignored. Hundreds of careful, dated, first-hand accounts are much harder to ignore. If you choose to allow it, your account can be shared with state and federal consumer protection agencies and with lawmakers working to protect buyers, especially older buyers. You decide, separately and in writing, what may be shared. You can say no and we will still listen.</p>
<p><a class="btn" href="/public-record">See the public record</a> <a class="btn ghost" href="/wyndham-timeshare-complaints">How to file a complaint</a></p>
</div></section>''', ld={"@context":"https://schema.org","@type":"Organization","name":"Exit Advocates","url":SITE,"description":"An advocacy group that gathers timeshare owners' first-hand accounts of how their timeshares were sold.","founder":{"@type":"Person","name":"John Ellis"},"email":"exitadvocates@gmail.com","telephone":"+1-510-426-6367","address":{"@type":"PostalAddress","addressLocality":"Costa Mesa","addressRegion":"CA","addressCountry":"US"},"areaServed":"US"})

# ---------------------------------------------------------------- How it works
page("how-it-works", "How it works - Exit Advocates",
 "The steps, the cost, and the honest limits of what Exit Advocates does for timeshare owners who were misled.",
'''<section class="hero slim"><div class="wrap"><h1>How it works</h1>
<p class="lead">Four steps, no surprises. You can stop at any point.</p></div></section>
<section><div class="wrap narrow">
<img class="float-img wide" src="/assets/img/contract-torn.jpg" width="409" height="274" alt="A man in a suit tearing a paper marked contract in half">
<ol class="steps">
<li><h3>Tell us what happened</h3><p>Fill in the form on this site. Write it the way you would tell a friend. There is no charge and no obligation.</p></li>
<li><h3>We talk</h3><p>We call you at a time that suits you, or you can <a href="https://calendar.app.google/EWQo5jpxF4vAendF6" rel="noopener" target="_blank">book a call yourself</a>. We ask about dates, places, names, what you were told and what you signed. If we would like to record the call, we ask first and record only if you say yes on the call. A family member is welcome to join.</p></li>
<li><h3>We tell you honestly whether we can help</h3><p>We help only where an owner can show us they were told something untrue that led to the purchase, or where an older owner was taken advantage of. If that is not your situation, we will say so and point you to free resources.</p></li>
<li><h3>Your complaint, in your words</h3><p>We help you turn the facts and your documents into a clear written complaint to the company's leadership. You review every word, you sign it, and you decide whether and when to send it. We also show you how to file the same account with government consumer agencies.</p></li>
</ol>

<h2 class="clear">What it costs</h2>
<img class="float-img" src="/assets/img/money.jpg" width="411" height="272" alt="Close-up of hundred dollar bills">
<p>Telling us your story is free. Some of the help we give is free. Where there is a fee, it is set case by case with regard to what you can afford, it is written down, and you agree to it in writing before any paid work begins. You will never owe us anything you did not agree to in writing.</p>

<h2>What happens after the letter is sent</h2>
<p>The company decides how to respond. Some owners receive an offer, some receive a refusal, and some receive no answer. We cannot control or predict that, and we do not guarantee any result. What we can do is make sure your account is clear, factual, complete and on the record.</p>

<h2>Important</h2>
<p>You remain responsible for your contract, your loan and your maintenance fees unless the company releases you in writing. We do not advise anyone to stop paying. Stopping payments can lead to collections, damage to your credit, foreclosure and legal action. If you need advice about your legal rights, speak with an attorney licensed in your state.</p>

<h2>Free places to file a complaint yourself</h2>
<ul>
<li>Your state attorney general's consumer protection office</li>
<li>The Federal Trade Commission at <a href="https://reportfraud.ftc.gov" rel="noopener">reportfraud.ftc.gov</a></li>
<li>The Consumer Financial Protection Bureau at <a href="https://www.consumerfinance.gov/complaint/" rel="noopener">consumerfinance.gov/complaint</a>, if your complaint involves a loan</li>
</ul>
</div></section>''')

# ---------------------------------------------------------------- About
page("about", "About - Exit Advocates",
 "Exit Advocates was founded by John Ellis to help timeshare owners who were misled put their experience on the record.",
'''<section class="hero slim"><div class="wrap"><h1>About Exit Advocates</h1>
<p class="lead">We believe timeshare can be an honest product. Too often it is not sold honestly.</p></div></section>
<section><div class="wrap narrow">
<img class="float-img" src="/assets/img/exit-sign-beach.jpg" width="246" height="185" alt="Hands holding a lit exit sign on a beach at sunset">
<p>Exit Advocates was founded by John Ellis in Costa Mesa, California. John has spent more than a decade talking with timeshare owners, many of them retired, about what they were told in the sales room and what they found out afterward.</p>
<p>Many of those owners bought from Wyndham. John has personally heard hundreds of their accounts of high-pressure and misleading sales presentations, including salespeople who prayed over a Bible with a buyer to get a sale closed.</p>
<p>The same accounts come up again and again: a promise made out loud that appears nowhere in the paperwork, a purchase pushed on someone in their eighties, an "upgrade" that solved nothing. Most of these owners were never foolish. They trusted someone who was paid to be trusted.</p>
<h2>Helping others through self sacrifice</h2>
<p>Helping people is not something added to this work. It is the reason the work exists. It means late-night phone calls taken anyway, and standing up for an owner when walking away would be easier and cheaper. We give first, and we measure success by what changes for owners.</p>
<h2>A group, a team and a record of stories</h2>
<p><strong>The group</strong> is owners and helpers who know they are not the only ones this happened to. <strong>The team</strong> is people who gather stories carefully and document them accurately. <strong>The record</strong> is a growing collection of first-hand accounts, each told by the person who lived it, shared only with their permission, and kept accurate to what they can document. We do not embellish a true story.</p>
<p>If you would like to help, choose "I want to help" on <a href="/tell-your-story">the form</a> and tell us a little about yourself.</p>
<h2>What we are working toward</h2>
<p>Two things. First, to help individual owners who were misled say clearly, in writing and in their own words, what happened to them. Second, with each owner's permission, to bring those accounts to the regulators and lawmakers who can require honest sales practices, with particular care for older buyers.</p>
<p>We want timeshare to be a reputable business that works for owners as well as developers.</p>
<h2>What we are not</h2>
<p>We are not a law firm, and we are not affiliated with any timeshare company. We do not promise outcomes. We will always tell you plainly what we can and cannot do.</p>
<h2>Contact</h2>
<p><strong>John Ellis</strong>, CEO and Owner<br>Exit Advocates<br>Costa Mesa, California<br><a href="tel:+15104266367">(510) 426-6367</a><br><a href="mailto:exitadvocates@gmail.com">exitadvocates@gmail.com</a></p>
<p>Or use the <a href="/tell-your-story">form on this site</a>, or book a 30-minute phone call, at no cost, any day between 10 AM and 9 PM Pacific.</p>
<p><a class="btn" href="https://calendar.app.google/EWQo5jpxF4vAendF6" rel="noopener" target="_blank">Book a call with John</a></p>
</div></section>''')

# ---------------------------------------------------------------- Intake form
STATES = "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split()
opts = "".join(f"<option>{s}</option>" for s in STATES)
page("tell-your-story", "Tell us what happened - Exit Advocates",
 "Tell Exit Advocates what happened when you bought your timeshare. No charge and no obligation.",
'''<section class="hero slim"><div class="wrap"><h1>Tell us what happened</h1>
<p class="lead">Tell us in your own words. It takes about ten minutes, there is no charge, and sending it does not make you a client.</p></div></section>
<section><div class="wrap narrow">
<div class="card"><h3>Before you start</h3>
<ul>
<li><strong>Who reads it:</strong> John Ellis reads it and gets back to you, usually within two business days.</li>
<li><strong>Where it goes:</strong> into a private record. It is not posted on this site. It is not shared with a regulator, a lawmaker or an attorney unless you tick the box that allows it.</li>
<li><strong>What you need:</strong> your name, a phone number or an email address, your story, and your OK for us to contact you. Those are marked *. You can leave everything else blank. We do not ask for your Social Security number, bank or card numbers, or passwords.</li>
<li><strong>If you need to stop:</strong> this page cannot save a half-finished form. Send what you have, and John can go over the rest with you when you talk.</li>
<li><strong>If you would rather talk:</strong> call John at (510) 426-6367, or <a href="''' + BOOKING_URL + '''" rel="noopener" target="_blank">book a 30-minute phone call</a>. There is no cost.</li>
<li><strong>If you signed only days ago:</strong> do not wait for us. Timeshare contracts have a short deadline to cancel, usually only a few days. Read that section of your contract today.</li>
</ul></div>
<form id="intake" novalidate>
<input type="hidden" name="path" value="Owner">
<fieldset><legend>About you</legend>
<label for="name">Your name *</label><input id="name" name="name" autocomplete="name" required>
<label for="relationship">Are you the owner?</label>
<select id="relationship" name="relationship"><option>I am the owner</option><option>I am a family member helping the owner</option><option>I worked in timeshare sales</option><option>I want to help other owners</option><option>Other</option></select>
<p class="hint">Helping a parent or someone else? Put your own name above, and start your story with the owner's name. Please have their permission first. If you work or worked in timeshare sales, use the <a href="/insider-report">insider report</a> instead. You can leave your name out of that one. If you are here to help other owners, use the story box to tell us how.</p>
<div class="row"><div><label for="phone">Phone</label><input id="phone" name="phone" type="tel" autocomplete="tel"></div>
<div><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email"></div></div>
<p class="hint">We need one of these, a phone number or an email address. You do not have to give both. *</p>
<div class="row"><div><label for="state">State you live in</label><select id="state" name="state"><option value="">Choose</option>''' + opts + '''</select></div>
<div><label for="best_time">Best time to call, in your local time</label><input id="best_time" name="best_time" placeholder="For example, weekday mornings"></div></div>
</fieldset>

<fieldset><legend>Your story</legend>
<label for="what_told">What happened? *</label>
<p class="hint">Start with what you were told that turned out not to be true. Who said it, and what did you sign or pay because of it? Then tell us what has happened since. If the trouble came later, such as a letter from the company or a limit on your account, tell us that too.</p>
<textarea id="what_told" name="what_told" rows="10" required></textarea>
<p class="hint">Write it the way you would tell a friend. A few sentences is enough to start. There is room for about 800 words. If you have more, tell us so at the end and John will ask you for the rest.</p>
<label for="documents">What paperwork do you still have? A short list is fine.</label>
<textarea id="documents" name="documents" rows="3" placeholder="For example: contract, loan statement, notes from the day, emails"></textarea>
<p class="hint">Just list it for now. Please do not send documents yet. We will ask for them when we talk.</p>
<label for="want">What would you like to happen?</label>
<p class="hint">There is no wrong answer. We cannot promise any result, but it tells us what matters to you.</p>
<textarea id="want" name="want" rows="3"></textarea>
</fieldset>

<fieldset><legend>About the purchase (optional)</legend>
<p class="hint">Leave any box empty. Rough answers are fine. If you bought more than once, start with the purchase that troubles you most and mention the others in your story. We ask the owner's age because we also help older owners who were taken advantage of.</p>
<div class="row"><div><label for="company">Timeshare company</label><input id="company" name="company"></div>
<div><label for="location">Where the sale took place</label><input id="location" name="location" placeholder="Resort or city"></div></div>
<div class="row"><div><label for="purchase_date">When (month and year is fine)</label><input id="purchase_date" name="purchase_date"></div>
<div><label for="age_at_sale">Owner's age at the time</label><input id="age_at_sale" name="age_at_sale" inputmode="numeric"></div></div>
<label for="salesperson">Salesperson's name, if you remember</label><input id="salesperson" name="salesperson">
<div class="row"><div><label for="amount_paid">About how much have you paid in all?</label><input id="amount_paid" name="amount_paid"></div>
<div><label for="loan_balance">About how much do you still owe on a loan, if anything?</label><input id="loan_balance" name="loan_balance"></div></div>
<label for="maintenance_fee">Yearly maintenance fee</label><input id="maintenance_fee" name="maintenance_fee">
<details class="more"><summary>More detail, if you have it (optional)</summary>
<label for="event_type">What kind of meeting was it?</label>
<select id="event_type" name="event_type"><option value="">Choose</option><option>First purchase after a sales tour</option><option>An "owner update" or owner meeting</option><option>An upgrade or add-on purchase</option><option>A phone or online sale</option><option>Other</option></select>
<div class="row"><div><label for="manager">Manager or closer's name, if known</label><input id="manager" name="manager"></div>
<div><label for="ownership_level">Points or ownership level (for example, VIP level)</label><input id="ownership_level" name="ownership_level"></div></div>
<label for="amount_financed">Amount financed at the sale, if any</label><input id="amount_financed" name="amount_financed">
<label for="contract_says">What does the contract or paperwork actually say about what you were told?</label>
<textarea id="contract_says" name="contract_says" rows="3"></textarea>
<label for="witnesses">Was anyone with you who heard it?</label><input id="witnesses" name="witnesses" placeholder="For example: my husband, my daughter">
<label for="complained_to_company">Have you complained to the company? What happened?</label>
<textarea id="complained_to_company" name="complained_to_company" rows="2"></textarea>
<label for="filed_with_regulator">Have you filed with a government agency? Which one?</label><input id="filed_with_regulator" name="filed_with_regulator">
</details>
</fieldset>

<fieldset><legend>Your permission</legend>
<p class="hint">We need the first box ticked before you can send your story. Without it we are not allowed to contact you. The other boxes are your choice. If you are not sure, leave them empty. You can agree later in writing.</p>
<label class="check"><input type="checkbox" name="consent_contact" required> <span>Yes, Exit Advocates may contact me by phone, email or text about what I have written here. * I can ask you to stop at any time.</span></label>
<label class="check"><input type="checkbox" name="consent_share"> <span>Optional. Exit Advocates may share my account and documents with government agencies and regulators, such as the FTC, the CFPB, state attorneys general and state timeshare regulators, and with lawmakers.</span></label>
<label class="check"><input type="checkbox" name="consent_attorney"> <span>Optional. Exit Advocates may share my account and documents with an attorney working on timeshare consumer protection.</span></label>
<p class="hint">By sending this form you confirm that what you have written is true to the best of your knowledge, and you agree to our <a href="/terms">Terms and Conditions</a> and <a href="/privacy">Privacy Policy</a>. Exit Advocates is not a law firm, and sending this form does not make you a client.</p>
</fieldset>
<div class="hp" aria-hidden="true"><label>Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label></div>
<div id="form-msg" role="alert" aria-live="assertive"></div>
<button class="btn" type="submit">Send my story</button>
</form>
<div id="thanks" hidden><h2>Thank you. We have your story.</h2>
<p>Your reference is <strong id="case-id"></strong>. Please keep it.</p>
<p>What happens next: John will read what you wrote and contact you, usually within two business days, at the phone number or email you gave. There is nothing you need to do until then, and you do not owe anything.</p>
<p>If you gave an email address, we are sending you a message with this reference. If you do not see it, look in your spam or junk folder.</p>
<p>This report came to Exit Advocates only. It has not been filed with the company or with a government agency. Filing with an agency is free, and you can do it yourself. See <a href="/wyndham-timeshare-complaints">how to file a complaint</a>.</p>
<p>If you would rather choose the time yourself, you can book a 30-minute phone call. There is no cost.</p>
<p><a class="btn" href="https://calendar.app.google/EWQo5jpxF4vAendF6" rel="noopener" target="_blank">Book a call with John</a></p>
<p><a href="/how-it-works">Read how it works</a></p></div>
</div></section>
<script src="/assets/form.js" defer></script>''', cta=False)

# ---------------------------------------------------------------- Privacy
page("privacy", "Privacy Policy - Exit Advocates", "How Exit Advocates collects, uses and protects what you tell us.",
f'''<section class="hero slim"><div class="wrap"><h1>Privacy Policy</h1><p class="lead">Effective {EFFECTIVE}</p></div></section>
<section><div class="wrap narrow legal">
<p>ExitAdvocates.com is operated by Ellisius, Inc., doing business as Exit Advocates, Costa Mesa, California.</p>
<h2>What we collect</h2>
<p>What you choose to give us: your name, phone number, email address, state, details of your timeshare purchase, your account of what happened, and any documents you later send us. If you use the insider report form you may leave out your name and contact details, and we then hold only what you wrote. If we speak by phone and you agree on the call, we may keep a recording and a written transcript.</p>
<h2>How we use it</h2>
<p>To contact you about your inquiry, to understand your situation, to help you prepare your own written complaint if we work together, and to keep an accurate record of what you told us and when. If you give an email address, we send one automatic message confirming we received your report and giving you a reference number.</p>
<h2>When we share it</h2>
<p>Only in these cases:</p>
<ul>
<li><strong>With your permission.</strong> Each permission is a separate box. If you tick it, or later agree in writing, we may share your account and documents with government agencies, regulators and lawmakers, and, under its own box, with an attorney working on timeshare consumer protection. If you separately agree, we may quote your account publicly without your name. We will not publish your name with your account unless you agree to that in writing.</li>
<li><strong>With service providers</strong> who store or process information for us, such as our email and document storage provider, under their own confidentiality obligations.</li>
<li><strong>When the law requires it</strong>, for example in response to a subpoena or court order.</li>
</ul>
<p><strong>If you sign the petition,</strong> your name, city and state are included on the petition delivered to state attorneys general, federal agencies and members of Congress. Your email address is used to confirm your signature and is not printed on the petition. You can ask us to remove your name at any time.</p>
<p>We do not sell your information. We do not share it for advertising.</p>
<h2>Not privileged</h2>
<p>We are not a law firm. What you tell us is not protected by attorney-client privilege.</p>
<h2>Call recording</h2>
<p>We record a call only after telling you and only if you say yes on the call. You can decline or ask us to stop.</p>
<h2>Cookies and tracking</h2>
<p>This site uses no advertising cookies and no tracking pixels.</p>
<h2>How long we keep it</h2>
<p>We keep your account and documents for as long as they may be needed for the purposes above, including consumer protection work you gave permission for. You may ask us to delete what we hold, and we will do so unless the law requires us to keep it.</p>
<h2>Your choices</h2>
<p>You may ask to see, correct or delete what we hold about you, withdraw any permission you gave, or ask us to stop contacting you. Withdrawing a permission applies from then on; we cannot recall what was already shared. To make a request, {contact_line()}.</p>
<h2>Children</h2>
<p>This site is for adults. We do not knowingly collect information from anyone under 18.</p>
<h2>Changes</h2>
<p>If we change this policy we will post the new version here with a new effective date.</p>
</div></section>''', cta=False)

# ---------------------------------------------------------------- Terms
page("terms", "Terms and Conditions - Exit Advocates", "The terms that apply when you use ExitAdvocates.com or contact Exit Advocates.",
f'''<section class="hero slim"><div class="wrap"><h1>Terms and Conditions</h1><p class="lead">Effective {EFFECTIVE}</p></div></section>
<section><div class="wrap narrow legal">
<h2>1. Who we are</h2>
<p>ExitAdvocates.com (the "Site") is operated by Ellisius, Inc., a California corporation doing business as Exit Advocates, Costa Mesa, California ("Exit Advocates," "we," "us"). By using the Site, sending us a form, or speaking with us, you agree to these Terms. If you do not agree, please do not use the Site.</p>
<h2>2. We are not a law firm</h2>
<p>Exit Advocates is not a law firm. We are not attorneys. We do not give legal advice, and nothing on the Site or said by us is legal advice. Using the Site, sending us information, or speaking with us does not create an attorney-client relationship, and what you tell us is not protected by attorney-client privilege. If you need legal advice, speak with an attorney licensed in your state. We also do not give tax, financial, credit or investment advice.</p>
<h2>3. No guarantee of any result</h2>
<p>We do not promise or guarantee any outcome. We do not guarantee that a timeshare contract will be cancelled, that you will be released from any obligation, that you will receive a refund or any money, or that your credit will be protected. Every situation is different. Anything described on the Site, including any account of another owner's experience, is an example only and does not predict what will happen for you.</p>
<h2>4. Your contract and your payments are your decision</h2>
<p>You remain responsible for your timeshare contract, loan and maintenance fees unless and until you are released in writing by the company you owe. We do not tell anyone to stop making payments. Stopping payments can lead to collection activity, damage to your credit, foreclosure and legal action. Any decision about your payments is yours alone, and you should get advice from a licensed attorney before making it.</p>
<h2>5. Not affiliated with any timeshare company</h2>
<p>Exit Advocates is independent. We are not affiliated with, endorsed by, or sponsored by any timeshare developer, resort, owners' association or exchange company. Company and resort names are the property of their owners and are used only to identify them.</p>
<h2>6. The Site is general information</h2>
<p>The Site is for general information. It may be incomplete or out of date, and laws differ from state to state. Do not rely on it as a substitute for professional advice about your own situation.</p>
<h2>7. What we do, and when you become a client</h2>
<p>We help an owner put their own experience into a clear written complaint to the timeshare company's leadership. The letter is the owner's letter: the owner reviews it, signs it and decides whether to send it. We help only owners who can show us that they were told something untrue that led them to buy, or who were elderly at the time of sale and were taken advantage of. We decide who we can help, and we may decline anyone. We do not negotiate legal claims, file anything with a court, or tell you what your legal rights are.</p>
<p>Submitting a form or talking with us does not make you a client and does not oblige us to help you. Any paid service is provided only under a separate written agreement signed by you and by us. If that agreement and these Terms differ, that agreement controls for the service it covers.</p>
<p>Some help is free. Where there is a fee, it is set case by case with regard to what you can afford, and it is written into your agreement and accepted by you before any paid work starts. You never owe us anything you did not agree to in writing.</p>
<h2>8. What you send us</h2>
<p>When you tell us your story or send documents, you confirm that:</p>
<ul>
<li>you are 18 or older and are describing your own first-hand experience, or you are authorized to act for the owner;</li>
<li>what you tell us is true and complete to the best of your knowledge, and you will tell us if you learn something was wrong;</li>
<li>the documents you send are genuine and you have the right to share them;</li>
<li>you will not send us another person's private information unless you have the right to.</li>
</ul>
<p>You are responsible for the accuracy of what you send. We may decline or remove any submission.</p>
<h2>9. How we may use your account</h2>
<p>You keep ownership of your story and documents. We use them only in the ways you agree to. On our form you choose, separately, whether we may: (a) contact you; (b) share your account and documents with government agencies, regulators and lawmakers; (c) share them with an attorney working on timeshare consumer issues; and (d) quote your account publicly without your name. We will not publish your name with your account unless you separately agree in writing.</p>
<p>For each permission you give, you grant us a non-exclusive, royalty-free permission to copy, store, summarize and share your account for that purpose. You may withdraw a permission at any time by writing to us. Withdrawal applies from then on; we cannot recall what was already shared. We may also disclose information when the law requires it, such as in response to a subpoena or court order. We do not pay for stories.</p>
<h2>10. Call recording</h2>
<p>We record a call only if you say yes on the call after we tell you it is being recorded. You may decline, and you may ask us to stop at any time. You agree not to record a call with us without telling us and getting our agreement first.</p>
<h2>11. How we contact you</h2>
<p>By giving us your phone number or email address you agree that we may call, email or text you about your inquiry at that number or address. Message and data rates may apply. You can tell us to stop at any time, by any reasonable means, including replying STOP to a text. Agreeing to be contacted is not a condition of any purchase.</p>
<h2>12. Privacy</h2>
<p>Our <a href="/privacy">Privacy Policy</a> explains what we collect and how we protect it. It is part of these Terms.</p>
<h2>13. Referrals and other websites</h2>
<p>We may give you the names of independent attorneys or other professionals, or link to other websites. They are independent of us. We do not control them and are not responsible for their advice, services or fees. Any relationship you form with them is between you and them. If we would receive any payment in connection with a referral, we will tell you in writing before you act on it.</p>
<h2>14. Acceptable use and ownership of the Site</h2>
<p>The Site and its content belong to us or our licensors. You may view and print it for your own personal use. You may not copy it for commercial use, interfere with the Site, try to access it without permission, or use it to send anything false, unlawful or harmful.</p>
<h2>15. No warranties</h2>
<p>The Site is provided "as is" and "as available." To the fullest extent the law allows, we disclaim all warranties, express or implied, including accuracy, fitness for a particular purpose and non-infringement.</p>
<h2>16. Limit of liability</h2>
<p>To the fullest extent the law allows, Exit Advocates, Ellisius, Inc., and their owners, employees and contractors are not liable for any indirect, incidental, special, consequential or punitive damages, or for any loss arising from your use of the Site or your reliance on anything on it. Our total liability for any claim arising from the Site is limited to the greater of $100 or the amount you paid us in the 12 months before the claim. Some states do not allow some of these limits, so they may not apply to you. Nothing in these Terms limits liability that cannot be limited by law.</p>
<h2>17. Your responsibility to us</h2>
<p>If a claim is made against us because something you sent us was knowingly false, was not yours to share, or because you broke these Terms, you agree to cover our reasonable losses and costs from that claim, to the extent the law allows.</p>
<h2>18. Disputes</h2>
<p>If you have a concern, please contact us first and give us 30 days to try to resolve it. These Terms are governed by California law, and any dispute will be heard in the state or federal courts located in Orange County, California, unless the law of your home state gives you the right to bring it there.</p>
<h2>19. Changes and general terms</h2>
<p>We may update these Terms. The effective date above shows the latest version, and the updated Terms apply from the date they are posted. If any part of these Terms is found unenforceable, the rest stays in effect. These Terms and the Privacy Policy are the whole agreement between you and us about the Site.</p>
<h2>20. Contact</h2>
<p>Exit Advocates, Costa Mesa, California. To reach us, {contact_line()}.</p>
</div></section>''', cta=False)


# ---------------------------------------------------------------- Stories
STORY_NOTE = '<p class="note">This is one person\'s account. Every situation is different, and nothing here is a promise of any result. Exit Advocates is not a law firm.</p>'
page("stories", "Owner stories - Exit Advocates",
 "First-hand accounts of timeshare sales, told by the people who lived them and shared with their permission.",
'''<section class="hero slim"><div class="wrap"><h1>Stories</h1>
<p class="lead">One story is easy to dismiss. The same story, told by owners who have never met, is a pattern. Each account here is told by the person who lived it, or by someone who was there, and is kept accurate to what can be documented.</p></div></section>
<section><div class="wrap"><div class="cards" id="story-list">
<a class="card story" href="/stories/marjorie-zibell"><h3>Marjorie Zibell, Seymour, Wisconsin</h3><p>The founding story. Why Exit Advocates exists, told by founder John Ellis.</p></a>
</div>
<p class="note">Would you like your own story page? <a href="/tell-your-story">Tell us what happened</a>. Nothing is published until you have read it and agreed in writing.</p>
<p class="note">Looking for court verdicts and attorney general actions? See <a href="/public-record">the public record</a>.</p>
</div></section>''')

page("stories/marjorie-zibell", "Marjorie Zibell - the founding story - Exit Advocates",
 "The story of Marjorie Zibell of Seymour, Wisconsin, and the phone call that explains why Exit Advocates exists.",
'''<section class="hero slim"><div class="wrap narrow"><p class="note"><a href="/stories">Stories</a> / The founding story</p><h1>Marjorie Zibell</h1>
<p class="lead">Seymour, Wisconsin. Told by John Ellis, founder of Exit Advocates.</p></div></section>
<section><div class="wrap narrow story-body">
<p>Marjorie Zibell of Seymour, Wisconsin, was a Platinum owner with Wyndham. She has since passed away. What remains in the records is a name and an ownership level. Her story is the reason a record of stories has to exist, because systems keep the data and nobody keeps the story.</p>
<p>Marjorie had dementia, and she could not protect herself. She was sold to again and again. I have seen this pattern up close: older owners losing their savings to sales that keep coming back for more.</p>
<p>When I saw what was happening to Marjorie, I did the one thing that might help. I called her son, because I needed to reach somebody who could look out for her. I made that call because it was the right thing to do.</p>
<p>Her son did not know me. When I told him what was going on, he hung up.</p>
<p>A few months later, after Marjorie had died, her son called me back to thank me. By then he had learned how much of her savings had gone to timeshare purchases from Wyndham, and to others who came after her, and that she had almost lost everything.</p>
<p>Marjorie cannot tell her story now. Exit Advocates exists so the next Marjorie can tell hers while it can still change the outcome, and so no family has to learn the truth only after it is too late.</p>
<p><em>John Ellis</em></p>
''' + STORY_NOTE + '''</div></section>''')

page("stories/_template", "STORY TEMPLATE - not published", "Template.",
'''<section class="hero slim"><div class="wrap narrow"><p class="note"><a href="/stories">Stories</a> / Owner story</p><h1>FIRST NAME AND LAST INITIAL</h1>
<p class="lead">CITY, STATE. Bought in YEAR.</p></div></section>
<section><div class="wrap narrow story-body">
<p>THE OWNER'S STORY, IN THE OWNER'S OWN WORDS, EXACTLY AS THE OWNER APPROVED IT. One paragraph per p tag.</p>
<p class="note">Published with the owner's written permission on DATE. Reference CASE-ID.</p>
''' + STORY_NOTE + '''</div></section>''', noindex=True)


# ---------------------------------------------------------------- Public record
def rec(title, meta, body, url, src):
    return f'<article class="card rec"><h3>{title}</h3><p class="note">{meta}</p>{body}<p class="src">Source: <a href="{url}" rel="noopener">{src}</a></p></article>'
RECORDS = "".join([
 rec("A San Francisco jury awards $20 million to a Wyndham salesperson who reported sales to the elderly",
     "Jury verdict. Reported by ABC7 San Francisco (KGO-TV), December 1, 2016.",
     '''<p>ABC7 reported that a San Francisco jury ordered Wyndham to pay former salesperson Patricia Williams $20 million in damages in a wrongful termination lawsuit against Wyndham Vacation Ownership. According to the report, she said she was fired after exposing fraudulent sales of timeshares to elderly customers at the company's San Francisco sales office.</p>
<p><strong>The company's response:</strong> ABC7 reported that Wyndham said it disagreed with the verdict and was considering an appeal, and that the allegations "were isolated to a single sales office years ago involving a small group of individuals who are no longer employed by the company." We have not confirmed what happened in the case after the verdict.</p>''',
     "https://abc7news.com/post/jury-orders-wyndham-to-pay-$20-million-to-whistleblower/1633669/", "ABC7 San Francisco"),
 rec("Wisconsin: Wyndham settles consumer complaints with refunds to 29 buyers",
     "Settlement with a state agency. Reported by FOX6 Milwaukee.",
     '''<p>FOX6 reported that the Wisconsin Department of Agriculture, Trade and Consumer Protection and Wyndham Vacation Ownership reached a settlement over complaints about timeshare sales in Wisconsin from 2008 through 2013. Wyndham agreed to provide $665,404.88 in cash refunds and debt relief to 29 consumers, whose contracts were rescinded, and to pay a $99,520 civil forfeiture and $62,702.20 in fees and costs.</p>
<p><strong>The company's position:</strong> according to the report, by entering the agreement Wyndham did not admit that it violated any Wisconsin law or regulation.</p>''',
     "https://www.fox6now.com/news/dozens-of-consumers-getting-money-back-from-complaints-tied-to-timeshare-sales", "FOX6 Milwaukee"),
 rec("New York: the attorney general reviews timeshare contracts; Hilton and Wyndham agree to changes",
     "Agreements with a state attorney general. Reported by the ABA Journal, October 17, 2014.",
     '''<p>The ABA Journal reported that Hilton Resorts agreed to change a clause in its New York timeshare contracts that, in the attorney general's words, "disclaimed responsibility for specific representations made by salespeople." It also reported that Wyndham Vacation Resorts agreed to temporarily stop offering reservation certificates for a Manhattan hotel, which the attorney general's office said had led some buyers to believe they were purchasing an interest in that property.</p>
<p><strong>The companies' responses:</strong> Hilton said its agreement was not prompted by any complaint or investigation. Wyndham said it applauded the attorney general's commitment to clarity for buyers.</p>''',
     "https://www.abajournal.com/news/article/new_york_attorney_general_reviews_timeshare_practices_hilton_wyndham_agree", "ABA Journal"),
 rec("California: Trendwest Resorts settles a consumer protection lawsuit",
     "Court-approved settlement. California Attorney General press release, October 29, 2003.",
     '''<p>The California Attorney General announced the settlement of a consumer protection lawsuit against Trendwest Resorts, then described as the world's third largest timeshare operator. The settlement required restitution to consumers, $795,000 in civil penalties and changes to business practices. The Attorney General said: "Trendwest misled consumers through deceptive sales practices and non-disclosure, and illegally denied consumers the ability to cancel their contracts."</p>''',
     "https://oag.ca.gov/news/press-releases/attorney-general-lockyer-settles-lawsuit-against-one-worlds-largest-timeshare", "California Department of Justice"),
 rec("California: Welk Resorts agrees to up to $3,550,000 in restitution",
     "Settlement resolving allegations. California Attorney General press release, June 3, 2020.",
     '''<p>The California Attorney General and the San Diego County District Attorney announced a settlement with Welk Resorts over its alleged misconduct in offering and selling timeshare interests. The settlement resolved allegations that Welk's sales practices violated California's timeshare, unfair competition and false advertising laws, and required up to $3,550,000 in consumer restitution and a compliance program.</p>''',
     "https://oag.ca.gov/news/press-releases/attorney-general-becerra-and-san-diego-district-attorney-stephan-secure-3550000", "California Department of Justice"),
 rec("Tennessee: Festiva agrees to a $3 million settlement",
     "Settlement of alleged violations. Tennessee Attorney General press release, February 24, 2016.",
     '''<p>The Tennessee Attorney General announced a $3 million settlement with Festiva, a network of vacation and timeshare companies, for alleged violations of federal telemarketing rules and the Tennessee Consumer Protection Act. Festiva agreed to $1,250,000 in cash restitution, up to $1,000,000 in loan forgiveness and a $750,000 payment to the state, and to guidelines for its telemarketing and face-to-face sales.</p>''',
     "https://www.tn.gov/attorneygeneral/news/2016/2/24/pr16-04.html", "Tennessee Attorney General"),
])
EXIT_REC = rec("Washington: an exit company pays $2.61 million over its \"100 percent money-back guarantee\"",
     "Consent decree. Washington Attorney General press release, September 28, 2021.",
     '''<p>The Washington Attorney General announced that timeshare exit company Reed Hein &amp; Associates must stop its deceptive practices and pay $2.61 million. The office said the company "deceptively advertised a 100 percent money-back guarantee," and that more than 2,800 Washington residents paid upfront fees ranging from just under $3,000 to tens of thousands of dollars, many of them still waiting for an exit years later.</p>
<p>This is why Exit Advocates makes no guarantee and promises no result. Be careful with anyone who does.</p>''',
     "https://www.atg.wa.gov/news/news-releases/ag-ferguson-reed-hein-pay-261-million-resolve-timeshare-exit-scheme-lawsuit", "Washington State Attorney General")
page("public-record", "The public record - Exit Advocates",
 "Court verdicts, attorney general settlements and news reports about timeshare sales practices, each linked to its original source.",
'''<section class="hero slim"><div class="wrap"><h1>The public record</h1>
<p class="lead">You do not have to take our word for it. These are court outcomes, state attorney general actions and news reports about how timeshares have been sold, each linked to its original source.</p></div></section>
<section><div class="wrap narrow">
<p class="note">How to read this page: each entry is our short summary of a public record or news report, and the link goes to the original. A settlement is not a finding of wrongdoing unless the record says so, and we include the company's response where the source reports one. These entries are not Exit Advocates cases. If any entry is inaccurate or out of date, tell us through <a href="/tell-your-story">the form</a> and we will correct it.</p>
<h2>Sales practices</h2>
<div class="recs">''' + RECORDS + '''</div>
<h2>A warning about exit companies</h2>
<div class="recs">''' + EXIT_REC + '''</div>
<h2>Did something like this happen to you?</h2>
<p>A public record shows that it has happened. Your own account, in your own words, shows that it is still happening. <a href="/tell-your-story">Tell us what happened</a>.</p>
</div></section>''')


# ---------------------------------------------------------------- Testimonial (uses the same intake backend; relationship = Testimonial)
page("testimonial", "Share a few words - Exit Advocates",
 "If John Ellis helped you, share a few words about your experience.",
'''<section class="hero slim"><div class="wrap"><h1>Share a few words</h1>
<p class="lead">If John helped you at some point over the years, a few honest sentences about your experience would mean a great deal, and may help the next owner decide to speak up.</p></div></section>
<section><div class="wrap narrow">
<form id="intake" novalidate data-told-msg="Please write a sentence or two about your experience." data-button="Send my words">
<input type="hidden" name="relationship" value="Testimonial">
<fieldset><legend>About you</legend>
<label for="name">Your name *</label><input id="name" name="name" autocomplete="name" required>
<div class="row"><div><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email"></div>
<div><label for="phone">Phone</label><input id="phone" name="phone" type="tel" autocomplete="tel"></div></div>
<p class="hint">An email address or a phone number, so we can confirm it is really you.</p>
<label for="state">City and state</label><input id="state" name="state" placeholder="For example, Duncan, SC">
</fieldset>
<fieldset><legend>Your experience</legend>
<label for="what_told">In your own words, what was your experience with John? *</label>
<textarea id="what_told" name="what_told" rows="7" required></textarea>
<p class="hint">Just the truth, good or bad. Please describe what actually happened for you.</p>
</fieldset>
<fieldset><legend>Your permission</legend>
<label class="check"><input type="checkbox" name="consent_contact" required> <span>Yes, Exit Advocates may contact me about what I have written. *</span></label>
<label class="check"><input type="checkbox" name="consent_quote"> <span>Exit Advocates may publish my words on its website with my first name, last initial, and city and state.</span></label>
<p class="hint">We will not publish anything without the second box ticked. If you also want to tell the full story of how your timeshare was sold to you, use <a href="/tell-your-story">Tell us what happened</a>. By sending this you agree to our <a href="/terms">Terms and Conditions</a> and <a href="/privacy">Privacy Policy</a>.</p>
</fieldset>
<div class="hp" aria-hidden="true"><label>Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label></div>
<div id="form-msg" role="alert" aria-live="assertive"></div>
<button class="btn" type="submit">Send my words</button>
</form>
<div id="thanks" hidden><h2>Thank you. That means a lot.</h2>
<p>Your reference is <strong id="case-id"></strong>. If you gave permission, your words may appear on the site after John has read them.</p>
<p><a href="/">Back to the home page</a></p></div>
</div></section>
<script src="/assets/form.js" defer></script>''', cta=False)

FAQ_HTML = '<h3>Can Exit Advocates cancel my Wyndham timeshare contract?</h3><p>No one can honestly promise that. Exit Advocates is not a law firm and does not promise or guarantee that any contract will be cancelled or any money refunded. We help owners who were misled put what happened into a clear written complaint in their own words. The company decides how to respond.</p><h3>Does it cost anything to file a complaint with a government agency?</h3><p>No. Filing a complaint with your state attorney general, the Federal Trade Commission or the Consumer Financial Protection Bureau is free, and you can do it yourself.</p><h3>Should I stop paying while my complaint is pending?</h3><p>We do not advise anyone to stop paying. You remain responsible for your contract, loan and maintenance fees unless the company releases you in writing, and stopping payments can lead to collections, credit damage and foreclosure. Speak with an attorney licensed in your state before making that decision.</p><h3>I just signed. Can I still cancel?</h3><p>Timeshare purchases come with a short cancellation period set by state law, and the deadline and the exact method are written in your contract. It is usually only a few days. If you may still be inside it, read that section of your contract today and follow its instructions exactly, in writing.</p><h3>Will my complaint be public?</h3><p>It depends on the agency. Some publish complaints or release them on request, and some keep them confidential. Ask the agency before you file if that matters to you.</p>'
FAQ_LD = {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': 'Can Exit Advocates cancel my Wyndham timeshare contract?', 'acceptedAnswer': {'@type': 'Answer', 'text': 'No one can honestly promise that. Exit Advocates is not a law firm and does not promise or guarantee that any contract will be cancelled or any money refunded. We help owners who were misled put what happened into a clear written complaint in their own words. The company decides how to respond.'}}, {'@type': 'Question', 'name': 'Does it cost anything to file a complaint with a government agency?', 'acceptedAnswer': {'@type': 'Answer', 'text': 'No. Filing a complaint with your state attorney general, the Federal Trade Commission or the Consumer Financial Protection Bureau is free, and you can do it yourself.'}}, {'@type': 'Question', 'name': 'Should I stop paying while my complaint is pending?', 'acceptedAnswer': {'@type': 'Answer', 'text': 'We do not advise anyone to stop paying. You remain responsible for your contract, loan and maintenance fees unless the company releases you in writing, and stopping payments can lead to collections, credit damage and foreclosure. Speak with an attorney licensed in your state before making that decision.'}}, {'@type': 'Question', 'name': 'I just signed. Can I still cancel?', 'acceptedAnswer': {'@type': 'Answer', 'text': 'Timeshare purchases come with a short cancellation period set by state law, and the deadline and the exact method are written in your contract. It is usually only a few days. If you may still be inside it, read that section of your contract today and follow its instructions exactly, in writing.'}}, {'@type': 'Question', 'name': 'Will my complaint be public?', 'acceptedAnswer': {'@type': 'Answer', 'text': 'It depends on the agency. Some publish complaints or release them on request, and some keep them confidential. Ask the agency before you file if that matters to you.'}}]}


# ---------------------------------------------------------------- Whistle Blowers and Complaints hub
page("whistleblowers-and-complaints", "Whistle Blowers and Complaints - Wyndham timeshare sales - Exit Advocates",
 "Report what happened in a Wyndham or other timeshare sales presentation. Owners and buyers can file a detailed complaint. Current and former sales staff can report what they saw, with or without their name.",
'''<section class="hero slim"><div class="wrap"><h1>Whistle Blowers and Complaints</h1>
<p class="lead">Two ways to put what you know on the record. Choose the one that fits you.</p></div></section>
<section><div class="wrap"><div class="cards two">
<div class="card"><h3>I am an owner, or I attended a sales presentation</h3>
<p>Tell us what you were told, what you signed because of it, and what happened afterward. It takes about ten minutes, and there is no charge.</p>
<p><a class="btn" href="/tell-your-story">File my complaint</a></p></div>
<div class="card"><h3>I work, or used to work, in timeshare sales</h3>
<p>Tell us how the presentation is run and what you saw happen to buyers. You may give your name or leave it out.</p>
<p><a class="btn" href="/insider-report">Make an insider report</a></p></div>
<div class="card"><h3>I want to add my name</h3>
<p>Sign the petition asking state attorneys general, federal agencies and Congress to investigate how timeshares are sold. It takes one minute.</p>
<p><a class="btn" href="/petition">Sign the petition</a></p></div>
</div></div></section>
<section class="alt"><div class="wrap narrow">
<h2>What happens to your report</h2>
<ul class="ticks">
<li>It goes to a private record that only Exit Advocates can see. It is not posted on this site.</li>
<li>John Ellis reads it and, if you asked to be contacted, gets back to you, usually within two business days.</li>
<li>Nothing is shared with a regulator, an attorney or anyone else unless you tick the box that allows it.</li>
<li>Nothing is published unless you later read it and agree in writing.</li>
</ul>
<h2>What we cannot promise</h2>
<ul class="crosses">
<li>We are not a law firm and cannot give legal advice.</li>
<li>We do not promise that any contract will be cancelled or any money returned.</li>
<li>If a court orders us to hand over records, we may have to comply. Read the insider page before you decide what to include.</li>
</ul>
<p class="note">You can also file directly with government agencies, free of charge. See <a href="/wyndham-timeshare-complaints">where to file a complaint</a> and <a href="/public-record">the public record</a>.</p>
</div></section>''', cta=False)

# ---------------------------------------------------------------- Insider report (may be anonymous)
page("insider-report", "Insider report for timeshare sales staff - Exit Advocates",
 "Current and former timeshare sales employees can report what they were trained to say and what they saw, with or without their name.",
'''<section class="hero slim"><div class="wrap"><h1>Insider report</h1>
<p class="lead">For people who work, or used to work, in timeshare sales, marketing or contracts. You do not have to give your name.</p></div></section>
<section><div class="wrap narrow">
<div class="card warn"><h3>Before you start</h3>
<ul>
<li><strong>Tell us what you personally saw and heard.</strong> Please do not send company documents, customer records or recordings, and do not paste them in. If you signed a confidentiality agreement, speak with an employment or whistleblower attorney before sharing anything covered by it.</li>
<li><strong>How your identity is protected:</strong> this form does not ask for your name, we do not put insider reports on the website, and we do not share one with anyone unless you tick a box below.</li>
<li><strong>What we cannot guarantee:</strong> we are not a law firm, so what you tell us is not legally privileged. If a court orders us to hand over records, we may have to. If that risk matters to you, leave out your name and any detail that would identify you, and do not use a work computer, work phone or work email.</li>
</ul></div>
<form id="intake" novalidate data-anon="1" data-told-msg="Please describe, in a few sentences, what you saw or were trained to do." data-button="Send my report">
<input type="hidden" name="path" value="Insider"><input type="hidden" name="relationship" value="I worked in timeshare sales">
<fieldset><legend>Your work</legend>
<div class="row"><div><label for="company">Company</label><input id="company" name="company"></div>
<div><label for="location">Sales center or resort</label><input id="location" name="location"></div></div>
<div class="row"><div><label for="role">Your role</label><input id="role" name="role" placeholder="For example: sales rep, closer, manager, contracts"></div>
<div><label for="years_worked">When you worked there</label><input id="years_worked" name="years_worked" placeholder="For example: 2019 to 2023"></div></div>
<label for="still_employed">Do you still work there?</label>
<select id="still_employed" name="still_employed"><option value="">Prefer not to say</option><option>Yes</option><option>No</option></select>
</fieldset>
<fieldset><legend>What you saw</legend>
<label for="training">How were you trained to present or sell? What were you told to say, or not to say?</label>
<textarea id="training" name="training" rows="5"></textarea>
<label for="what_told">What did you personally see happen to buyers? *</label>
<textarea id="what_told" name="what_told" rows="7" required></textarea>
<p class="hint">Dates, places and what was said matter most. Leave out customers' names.</p>
<label for="manager">Names of managers or trainers involved, if you choose to give them</label><input id="manager" name="manager">
<label for="complained_to_company">Did you or anyone else object inside the company? What happened?</label>
<textarea id="complained_to_company" name="complained_to_company" rows="3"></textarea>
<label for="filed_with_regulator">Have you reported this to a government agency? Which one?</label><input id="filed_with_regulator" name="filed_with_regulator">
</fieldset>
<fieldset><legend>Reaching you (optional)</legend>
<p class="hint">Leave all of this empty to stay anonymous. If you do, we cannot ask you follow-up questions.</p>
<label for="name">Name, or a name we can call you</label><input id="name" name="name">
<div class="row"><div><label for="email">Personal email</label><input id="email" name="email" type="email"></div>
<div><label for="phone">Personal phone</label><input id="phone" name="phone" type="tel"></div></div>
<label for="state">State you live in</label><input id="state" name="state">
</fieldset>
<fieldset><legend>Your permission</legend>
<label class="check"><input type="checkbox" name="consent_contact"> <span>Exit Advocates may contact me at the email or phone I gave above.</span></label>
<label class="check"><input type="checkbox" name="consent_share"> <span>Optional. Exit Advocates may share this report with government agencies and regulators, such as the FTC, the SEC, state attorneys general and state timeshare regulators.</span></label>
<label class="check"><input type="checkbox" name="consent_attorney"> <span>Optional. Exit Advocates may share this report with an attorney working on timeshare consumer protection.</span></label>
<label class="check"><input type="checkbox" name="consent_quote"> <span>Optional. Exit Advocates may quote this report publicly without my name or anything that identifies me.</span></label>
<p class="hint">By sending this you confirm it is true to the best of your knowledge, and you agree to our <a href="/terms">Terms and Conditions</a> and <a href="/privacy">Privacy Policy</a>.</p>
</fieldset>
<div class="hp" aria-hidden="true"><label>Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label></div>
<div id="form-msg" role="alert" aria-live="assertive"></div>
<button class="btn" type="submit">Send my report</button>
</form>
<div id="thanks" hidden><h2>Thank you. Your report is saved.</h2>
<p>Your reference is <strong id="case-id"></strong>. Write it down: if you stayed anonymous, it is the only way to add to this report later.</p>
<p>If you gave a way to reach you and ticked the first box, John will contact you, usually within two business days. Official whistleblower channels are listed on <a href="/timeshare-sales-whistleblowers">the page for sales employees</a>.</p>
<p>If you are willing to talk, you can book a 30-minute phone call. Booking asks for your name, email and phone number, so skip it if you want to stay anonymous.</p>
<p><a class="btn" href="https://calendar.app.google/EWQo5jpxF4vAendF6" rel="noopener" target="_blank">Book a call with John</a></p></div>
</div></section>
<script src="/assets/form.js" defer></script>''', cta=False)


# ---------------------------------------------------------------- Petition
page("petition", "Petition: investigate how timeshares are sold - Exit Advocates",
 "Sign the petition asking state attorneys general, the FTC, the CFPB and Congress to investigate timeshare sales practices, including Wyndham's, and to protect older buyers.",
'''<section class="hero slim"><div class="wrap"><h1>Petition: investigate how timeshares are sold</h1>
<p class="lead">One complaint is a misunderstanding. Tens of thousands of signatures and stories are a pattern no one can wave away.</p></div></section>
<section><div class="wrap narrow">
<p id="petition-count" class="count" hidden></p>
<div class="card petition-text">
<p><strong>To the Attorneys General of the fifty states, the Federal Trade Commission, the Consumer Financial Protection Bureau, and the Members of the United States Congress:</strong></p>
<p>We, the undersigned, are timeshare owners, former owners, family members of owners, and concerned members of the public. We believe that the way timeshares are sold, including by Wyndham, is not the doing of a rogue salesperson here and there, but a pattern. We respectfully ask you to:</p>
<ol>
<li>Investigate the sales practices used to sell timeshare interests, including those of Wyndham, with particular attention to sales made to buyers aged 65 and older.</li>
<li>Require that every timeshare sales presentation be recorded, and that the buyer be given a copy.</li>
<li>Require that every promise or oral representation made in the sales room be written into the contract.</li>
<li>Lengthen the period in which a buyer may cancel, and require that it be explained aloud, in plain language, at signing.</li>
<li>Require a fair, published way for an owner to give a timeshare back.</li>
</ol>
</div>
<h2>Add your name</h2>
<form id="intake" novalidate data-mode="petition" data-button="Sign the petition">
<input type="hidden" name="path" value="Petition">
<fieldset><legend>Your signature</legend>
<label for="name">Your full name *</label><input id="name" name="name" autocomplete="name" required>
<label for="email">Email *</label><input id="email" name="email" type="email" autocomplete="email" required>
<p class="hint">Your email is used to confirm your signature. It is not printed on the petition.</p>
<div class="row"><div><label for="city">City</label><input id="city" name="city" autocomplete="address-level2"></div>
<div><label for="state">State *</label><select id="state" name="state" required><option value="">Choose</option>STATE_OPTIONS</select></div></div>
<label for="relationship">I am signing as</label>
<select id="relationship" name="relationship"><option>A timeshare owner</option><option>A former timeshare owner</option><option>A family member of an owner</option><option>A current or former timeshare employee</option><option>A concerned member of the public</option></select>
<label for="what_told">Anything you would like officials to know (optional)</label>
<textarea id="what_told" name="what_told" rows="3"></textarea>
<input type="hidden" name="phone" value="">
</fieldset>
<fieldset><legend>Your permission</legend>
<label class="check"><input type="checkbox" name="consent_petition" required> <span>Yes, include my name, city and state on this petition when it is delivered to state attorneys general, federal agencies and members of Congress. *</span></label>
<label class="check"><input type="checkbox" name="consent_contact"> <span>Optional. Exit Advocates may email me about the petition and this work.</span></label>
<p class="hint">You can ask us to remove your name at any time. By signing you agree to our <a href="/terms">Terms and Conditions</a> and <a href="/privacy">Privacy Policy</a>.</p>
</fieldset>
<div class="hp" aria-hidden="true"><label>Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label></div>
<div id="form-msg" role="alert" aria-live="assertive"></div>
<button class="btn" type="submit">Sign the petition</button>
</form>
<div id="thanks" hidden><h2>Thank you. Your name is on the petition.</h2>
<p>Your reference is <strong id="case-id"></strong>.</p>
<p>Two things would help even more. If you have a story of your own, <a href="/tell-your-story">tell us what happened</a>. And please send this page to anyone who should sign it.</p></div>
</div></section>
<script src="/assets/form.js" defer></script>'''.replace("STATE_OPTIONS", opts), cta=False)

# ---------------------------------------------------------------- Complaints guide
page("wyndham-timeshare-complaints", "Wyndham timeshare complaints: where to file one and what is on the record - Exit Advocates",
 "How and where to file a complaint about a Wyndham timeshare sale, what to put in it, and the court verdicts and attorney general actions already on the public record.",
'''<section class="hero slim"><div class="wrap"><h1>Wyndham timeshare complaints: where to file one, and what is already on the record</h1>
<p class="lead">If you believe you were misled when you bought or upgraded a Wyndham timeshare, you are not the first. This page explains where a complaint actually counts, what to put in it, and what is already public.</p></div></section>
<section><div class="wrap narrow">
<p class="note">Exit Advocates is independent and is not affiliated with Wyndham or any timeshare company. This page is general information, not legal advice.</p>
<h2>Where to file a complaint</h2>
<p>Filing with a government agency is free, and you can do it yourself. Each complaint becomes part of a record that regulators use to decide where to look.</p>
<ul>
<li><strong>Your state attorney general's consumer protection office</strong>, in the state where you live.</li>
<li><strong>The attorney general and the timeshare regulator in the state where you bought.</strong> Many states have an agency that licenses timeshare sales. In Florida it is the Department of Business and Professional Regulation.</li>
<li><strong>The Federal Trade Commission</strong> at <a href="https://reportfraud.ftc.gov" rel="noopener">reportfraud.ftc.gov</a>.</li>
<li><strong>The Consumer Financial Protection Bureau</strong> at <a href="https://www.consumerfinance.gov/complaint/" rel="noopener">consumerfinance.gov/complaint</a>, if your complaint involves the loan or a credit card opened at the sale.</li>
<li><strong>The company itself, in writing.</strong> Keep a copy and proof of the date you sent it.</li>
</ul>
<h2>What to put in it</h2>
<ul class="ticks">
<li>The date and place of the sale, and the names of the salespeople if you have them.</li>
<li>What you were told, as close to the actual words as you can remember.</li>
<li>What you signed because of it, and what you found out afterward.</li>
<li>Your age at the time, if you were 65 or older.</li>
<li>What you paid, what you still owe, and your yearly fees.</li>
<li>Copies, never originals, of the contract and anything you were handed that day.</li>
</ul>
<p>Stick to what you saw, heard and signed. Facts carry further than anger, and a dated, specific account is hard to dismiss.</p>
<h2>What is already on the public record</h2>
<p>A San Francisco jury awarded $20 million to a Wyndham salesperson who said she was fired after reporting sales to elderly buyers. Wisconsin reached a settlement with Wyndham that refunded 29 buyers. New York's attorney general obtained changes to how timeshares were sold there. Each is summarized, with the company's response and a link to the source, on <a href="/public-record">the public record</a>.</p>
<h2>Common questions</h2>
''' + FAQ_HTML + '''
<h2>Add your account to the record</h2>
<p>We gather owners' first-hand accounts, with their written permission, so the pattern can be seen by the people who write the rules. If we can help you put yours into a clear complaint, we will tell you. If we cannot, we will say so. <a href="/tell-your-story">Tell us what happened</a>.</p>
</div></section>''', ld=FAQ_LD)

# ---------------------------------------------------------------- Sales employees
page("timeshare-sales-whistleblowers", "For current and former timeshare sales employees - Exit Advocates",
 "If you worked in timeshare sales and saw buyers misled, here is how to speak up safely, and where the official whistleblower channels are.",
'''<section class="hero slim"><div class="wrap"><h1>If you worked in timeshare sales and saw buyers misled</h1>
<p class="lead">Owners can describe what they were told. Only the people who worked the sales floor can describe what they were trained to say.</p></div></section>
<section><div class="wrap narrow">
<h2>What we would like to hear</h2>
<p>Your own first-hand account: how you were trained, what the presentation was designed to do, what happened to buyers who were elderly or confused, and what happened to employees who objected. Tell us what you personally saw and heard.</p>
<h2>Protect yourself first</h2>
<ul class="crosses">
<li>Exit Advocates is not a law firm and cannot advise you about your rights or your obligations to an employer.</li>
<li>Please do not send us company documents, customer records, recordings or anything you signed an agreement to keep confidential. Tell us what you witnessed in your own words.</li>
<li>Before you share documents with anyone, speak with an attorney who handles employment or whistleblower matters. Many offer a first conversation at no charge.</li>
</ul>
<h2>Official channels</h2>
<ul>
<li>Your state attorney general's consumer protection office.</li>
<li>The Federal Trade Commission at <a href="https://reportfraud.ftc.gov" rel="noopener">reportfraud.ftc.gov</a>.</li>
<li>The U.S. Securities and Exchange Commission's whistleblower office at <a href="https://www.sec.gov/whistleblower" rel="noopener">sec.gov/whistleblower</a>, for possible securities law violations at a publicly traded company.</li>
</ul>
<h2>It has been done before</h2>
<p>In 2016 a San Francisco jury awarded $20 million to a Wyndham salesperson who said she was fired after reporting sales to elderly buyers. The company said it disagreed with the verdict. The summary and source are on <a href="/public-record">the public record</a>.</p>
<h2>Talk to us</h2>
<p>Use the <a href="/insider-report">insider report form</a>. You may leave your name out. We will not publish or share your report without your permission.</p>
</div></section>''')

page("404", "Page not found - Exit Advocates", "Page not found.",
 '<section class="hero slim"><div class="wrap"><h1>That page is not here</h1><p class="lead"><a href="/">Go to the home page</a></p></div></section>')


# ---------------------------------------------------------------- Old addresses from the previous site -> new pages
OLD = {"home": "/", "services": "/how-it-works", "about-us": "/about", "contact": "/tell-your-story", "contact-us": "/tell-your-story",
       "testimonials": "/#testimonials", "timeshare-cancellation": "/how-it-works", "story": "/tell-your-story", "complaints": "/wyndham-timeshare-complaints"}
for old, new in OLD.items():
    (ROOT / f"{old}.html").write_text(f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Exit Advocates</title><meta name="robots" content="noindex"><link rel="canonical" href="{SITE}{new}"><meta http-equiv="refresh" content="0; url={new}"><script>location.replace("{new}")</script></head><body><p><a href="{new}">Continue to Exit Advocates</a></p></body></html>')

pages = ["", "how-it-works", "whistleblowers-and-complaints", "insider-report", "petition", "stories", "stories/marjorie-zibell", "public-record", "wyndham-timeshare-complaints", "timeshare-sales-whistleblowers", "testimonial", "about", "tell-your-story", "terms", "privacy"]
today = datetime.date.today().isoformat()
(ROOT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
  + "".join(f"<url><loc>{SITE}/{p}</loc><lastmod>{today}</lastmod></url>" for p in pages) + "</urlset>\n")
(ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n")
(ROOT / "CNAME").write_text("www.exitadvocates.com\n")
(ROOT / ".nojekyll").write_text("")
print("built")
