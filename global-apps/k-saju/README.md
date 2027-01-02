# StarPath K-Saju — by MM Studio Lab

A 100% English, client-side **K-Saju (Four Pillars / BaZi)** web app.
Live: https://jenifersu00-maker.github.io/global-apps/k-saju/

## What it does
- Birth date (+ optional time + time zone) → real Four Pillars calculated in the browser
  from the Sun's apparent longitude (exact solar-term boundaries) and the 60-day cycle.
- Free preview: Year / Month / Day / Hour pillars, Day Master profile, Five Elements
  donut + bars, 2027 (Ding Wei, Fire Goat) year reading with 4 index bars, today's lucky
  colour / direction / power hours / alignment score.
- Paid: **Full 2027 Blueprint ($9.99 one-time)** — 7 chapters: Ten-God map, 12-month
  2027 solar-term timeline, wealth & career, love & bonds, vitality & balance,
  2027–2036 decade roadmap, lucky keys.
- Guide: a clearly labelled illustrative guide portrait ("Your Digital Four Pillars Guide") that is
  a fictional character, not a real practitioner and not a photograph of a customer.
- Language: English only. No CJK characters and no Korean anywhere in the interface;
  every stem and branch is shown in its romanized form (Jia, Yi, Bing … / Rat, Ox, Tiger …).

## Files
```
index.html            landing + calculator + results + locked card + marketing + FAQ
privacy.html          Privacy Policy
terms.html            Terms of Service
assets/css/style.css  design system
assets/css/motion.css motion layer: stardust, orbit rings, reveals, shimmer, tilt
assets/js/config.js   CHECKOUT_URL, PRICE, ACCESS_CODE_HASHES   ← edit this
assets/js/saju.js     Four Pillars engine (astronomy + pillars + relations)
assets/js/content.js  all editorial copy (day masters, 2027, months, FAQ …)
assets/js/app.js      UI rendering, charts, unlock flow, full report
assets/js/motion.js   stardust canvas, scroll reveals, 3D tilt, chart draw-in
assets/img/og.png     social share image 1200×630 (English only)
assets/img/advisor-portrait.jpg  illustrative guide portrait (fictional character)
assets/img/blueprint-book.jpg    hardcover mock-up used next to the $4.99 Blueprint CTA
```

## Motion (assets/css/motion.css + assets/js/motion.js)
- Hero: champagne-gold stardust `<canvas>` (DPR-aware, pauses off-screen and on hidden tabs).
- Celestial wheel: outer and inner rings counter-rotate, each carrying a glowing orbit orb.
- Scroll: `IntersectionObserver` staggered reveals for section heads, cards, steps, FAQ.
- Buttons: gold shimmer sweep; ghost buttons glow on hover.
- Cards: subtle 3D tilt on pointer move (fine pointers only).
- Results: four pillars rise in sequence, the Five Elements donut draws its arcs,
  element bars and 2027 index bars fill smoothly.
- Everything respects `prefers-reduced-motion: reduce` (particles hidden, animations off).

## Wiring payments (no rebuild needed)
1. Open `assets/js/config.js`.
2. Set `CHECKOUT_URL` to your Gumroad / Polar / Creem product link, e.g.
   `https://yourname.gumroad.com/l/starpath-ksaju-2027`.
   The "Unlock Full Report — $9.99" button then opens it in a new tab.
   While `CHECKOUT_URL` is empty the button shows an honest "checkout coming soon"
   notice — no payment is ever simulated.
3. Delivery: give buyers an access code (e.g. in the Gumroad receipt / content /
   redirect URL `…/k-saju/?code=STAR-XXXX-XXXX`). Put the **SHA-256 hex hash** of each
   code in `ACCESS_CODE_HASHES`:
   ```
   python3 -c "import hashlib; print(hashlib.sha256(b'STAR-XXXX-XXXX').hexdigest())"
   ```
   The visitor can also type the code under "Already purchased? Enter your access code".
   Codes are stored only as hashes; the unlocked flag lives in `localStorage`
   (`starpath_ksaju_unlocked`).

## Method notes
- Year turns at the Start of Spring (Sun longitude 315°); months at the 12 "jie" solar
  terms (every 30°). Low-precision Meeus series — within a few minutes of KASI/JPL values.
- Day pillar: JDN + 49 mod 60 (2000-01-01 = Wu Horse). A day is counted from 23:00
  (late Rat hour), so 23:00–23:59 births take the next day's Day Master.
- Hour pillar stem from the Day stem (the "five rats" rule). Hidden stems are included
  in the engine data; the Ten-God map reads the visible stems, and the element balance
  counts the 8 visible characters.
- No personal data leaves the browser; no cookies, no analytics.

© 2027 MM Studio Lab. Entertainment product — not medical, legal or financial advice.
