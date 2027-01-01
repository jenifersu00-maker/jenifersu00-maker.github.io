/* ==========================================================================
   ShiftReset — 5-Min Burnout & Sleep Reset
   Vanilla JS. No dependencies, no network calls, no tracking.
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     MONETIZATION SLOT
     Paste your checkout link (Gumroad / Polar / Creem) between the quotes to
     activate the Pro button. While it is empty, the button shows an honest
     "checkout not live yet" notice — no fake checkout, no charge.
     ------------------------------------------------------------------------ */
  var CHECKOUT_URL = ''; // e.g. 'https://your-store.gumroad.com/l/shiftreset-pro'

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ------------------------------------------------------------------------
     DATA
     ------------------------------------------------------------------------ */
  var BREATHS = {
    '478': {
      name: '4-7-8 breathing',
      legend: 'In 4 · Hold 7 · Out 8',
      steps: [
        { label: 'Inhale', dur: 4, from: 0.58, to: 1 },
        { label: 'Hold', dur: 7, from: 1, to: 1 },
        { label: 'Exhale', dur: 8, from: 1, to: 0.58 }
      ]
    },
    'box': {
      name: 'Box breathing',
      legend: 'In 4 · Hold 4 · Out 4 · Hold 4',
      steps: [
        { label: 'Inhale', dur: 4, from: 0.58, to: 1 },
        { label: 'Hold', dur: 4, from: 1, to: 1 },
        { label: 'Exhale', dur: 4, from: 1, to: 0.58 },
        { label: 'Hold', dur: 4, from: 0.58, to: 0.58 }
      ]
    },
    'sigh': {
      name: 'Cyclic sighing (physiological sigh)',
      legend: 'In 2.5 · Top-up 1.5 · Out 6',
      steps: [
        { label: 'Inhale', dur: 2.5, from: 0.58, to: 0.86 },
        { label: 'Top-up', dur: 1.5, from: 0.86, to: 1 },
        { label: 'Exhale', dur: 6, from: 1, to: 0.58 }
      ]
    }
  };
  Object.keys(BREATHS).forEach(function (k) {
    BREATHS[k].cycle = BREATHS[k].steps.reduce(function (a, s) { return a + s.dur; }, 0);
  });

  var ICON_MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a7.2 7.2 0 1 0 10.5 10.5z"/><path d="M18.5 3.5v3M17 5h3"/></svg>';
  var ICON_PULSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12h4l2.5-6 4.5 12 2.5-6h5.5"/></svg>';
  var ICON_WAVE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7.5c2.2-2.6 4-2.6 6.2 0s4 2.6 6.2 0 4-2.6 5.6-.8"/><path d="M3 12.5c2.2-2.6 4-2.6 6.2 0s4 2.6 6.2 0 4-2.6 5.6-.8"/><path d="M3 17.5c2.2-2.6 4-2.6 6.2 0s4 2.6 6.2 0 4-2.6 5.6-.8"/></svg>';
  var ICON_BATTERY = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="7.5" width="17" height="9" rx="2.2"/><path d="M22 10.5v3"/><path d="M6.2 10.7v2.6"/></svg>';

  var PHASE_BOUNDS = [0, 105, 210, 300];
  var PHASE_LABELS = ['0:00–1:45', '1:45–3:30', '3:30–5:00'];
  var TOTAL = 300;

  var STATES = [
    {
      id: 'post-night',
      name: 'Post-Night Shift',
      accent: '#22D3EE',
      icon: ICON_MOON,
      breath: '478',
      breathLabel: '4-7-8 breath',
      desc: 'Just clocked out after nights. Your body still thinks it is mid-afternoon — wind down before daylight tells your brain to wake up.',
      doneLine: 'Lights low, phone down. Give the sleep gate a chance to open.',
      phases: [
        {
          label: 'Drop the alarm',
          title: 'Darken the room, slow the breath',
          steps: [
            'Sit on the edge of the bed or a chair. Feet flat, jaw loose, shoulders down.',
            'Follow the orb: inhale through your nose for 4, hold for 7, exhale through pursed lips for 8.',
            'Close the blinds before you start — lamps only, no overhead light.',
            'Still have to travel home? Wear wraparound sunglasses. Morning light suppresses melatonin and pushes sleep away.'
          ],
          why: 'A 4-7-8 pace slows breathing to about four breaths a minute. Longer exhales raise vagal tone and pull the heart rate down — the shift your body makes on its own as you fall asleep. Blocking morning light protects the melatonin your brain is still making.'
        },
        {
          label: 'Release the shift',
          title: 'Unload the neck and shoulders',
          steps: [
            'Ear to shoulder: drop your right ear toward your right shoulder and hold 20 seconds. Swap sides.',
            'Half neck rolls: chin down, roll slowly to the right 5 times, then left 5 times. Never roll behind the neck.',
            'Shoulder-blade squeeze: pull the blades together and down for 5 seconds, release. Repeat 5 times.',
            'Jaw release: tongue lightly on the roof of your mouth, teeth apart, lips closed. Three slow breaths.'
          ],
          why: 'A night of vigilance lives in the trapezius, neck and jaw. Holding a stretch for 15–30 seconds with slow breathing lowers perceived muscle tension — and gives your attention one calm thing to do instead of scanning for the next alarm.'
        },
        {
          label: 'The sleep gate',
          title: 'Eyes closed, room cool, phone away',
          steps: [
            'Eye palming: warm your palms, cup them over closed eyes without pressing. 60 seconds of complete darkness.',
            'With eyes closed, roll them slowly — up, right, down, left — three circles each way.',
            'Cool the room: 18–19°C / 65–67°F, blackout curtains or an eye mask, earplugs if the street is loud.',
            'Two more 4-7-8 breaths. When the timer hits zero: phone face down and out of reach. Stay in bed.'
          ],
          why: 'Core temperature has to drop about 1°C to start sleep; a cool room helps that happen. Palming cuts visual input, and keeping the phone out of arm’s reach closes the loop that keeps a post-night brain awake.'
        }
      ]
    },
    {
      id: 'mid-shift',
      name: 'Mid-Shift Stress Spike',
      accent: '#FB7185',
      icon: ICON_PULSE,
      breath: 'sigh',
      breathLabel: 'Cyclic sigh',
      desc: 'Pager, phones, a queue at the door. Your heart rate climbs faster than your workload — five minutes brings you back to steady.',
      doneLine: 'Steady hands. One task at a time for the next hour.',
      phases: [
        {
          label: 'Sigh it out',
          title: 'Two inhales, one long exhale',
          steps: [
            'Double inhale through the nose: one full breath, then a short second sip to top up the lungs.',
            'Long exhale through the mouth until your lungs feel empty. Let the orb set the pace — 5 to 8 cycles.',
            'Unclench: teeth apart, jaw loose, hands open. Press both feet into the floor and feel the ground.',
            'If it is safe to step away, give yourself 60 seconds away from the desk, bay or ward.'
          ],
          why: 'The physiological sigh is the fastest voluntary way to lower arousal: the top-up reinflates collapsed air sacs, and the long exhale slows the heart. In a randomized trial, five minutes a day of cyclic sighing improved mood and lowered respiratory rate more than mindfulness meditation (Balban et al., 2023).'
        },
        {
          label: 'Station stretch',
          title: 'Mobility you can do in place',
          steps: [
            'Shoulder rolls: 8 slow circles backwards, then 8 forwards. Let the shoulder blades move.',
            'Side neck stretch: right ear toward right shoulder, hold 15 seconds. No pulling. Switch sides.',
            'Forearm stretch: arm out, palm up, gently draw the fingers down with the other hand for 15 seconds each. Flip palm down and repeat.',
            'Stand up: 10 slow heel raises, or a 30-second walk if you are clear to leave.'
          ],
          why: 'Stress shows up as a locked posture — shoulders up, hands gripping, hips glued to the chair. A two-minute mobility break restores blood flow to stopped muscles and gives your attention a clean reset point before the next task.'
        },
        {
          label: 'Eyes on 20-20-20',
          title: 'Widen the focus, pick one next move',
          steps: [
            'Look at something at least 20 feet (6 m) away for 20 seconds. Then blink fully 10 times.',
            'Eye palming for 30 seconds — warm palms over closed eyes, no pressure.',
            'Three more cyclic sighs with the orb, exhale long and soft.',
            'Choose one task for the next hour and write it down. Just one.'
          ],
          why: 'The 20-20-20 rule eases the focusing muscle that locks up during close work. Naming a single next action lowers the mental load that keeps a stress spike going.'
        }
      ]
    },
    {
      id: 'pre-sleep',
      name: 'Pre-Sleep Racing Mind',
      accent: '#A78BFA',
      icon: ICON_WAVE,
      breath: '478',
      breathLabel: '4-7-8 breath',
      desc: 'Exhausted, but your brain is replaying the shift. Five minutes parks the thoughts and moves the body toward sleep.',
      doneLine: 'Thoughts parked. Let the breath carry you the rest of the way.',
      phases: [
        {
          label: 'Park the thoughts',
          title: 'Get it out of your head, onto the page',
          steps: [
            'Write three lines: what is done, what is pending, what I will do first tomorrow. Close the notebook.',
            'Let the orb set a 4-7-8 pace: in 4, hold 7, out 8 through pursed lips.',
            'Soften the body: tongue off the roof of your mouth, teeth apart, shoulders heavy, eyelids loose.',
            'Any thought that shows up gets one answer: “Tomorrow, 9 a.m.” Then back to the breath.'
          ],
          why: 'Racing thoughts at night are usually unfinished tasks rehearsed in working memory. Writing them down parks them outside your head, and a slow 4-7-8 breath raises vagal tone — the body’s brake — to carry you into sleep.'
        },
        {
          label: 'Tense and release',
          title: 'Progressive muscle release, feet to face',
          steps: [
            'Feet and calves: curl your toes and squeeze 5 seconds, then release for 10. Feel the difference.',
            'Hands and arms: make fists, tighten 5 seconds, release.',
            'Shoulders and neck: lift shoulders to your ears, hold 5 seconds, let them drop.',
            'Face: scrunch eyes, nose and jaw for 5 seconds, then let everything go soft.'
          ],
          why: 'Progressive muscle relaxation (Jacobson) trains you to notice tension and then let it go — one of the best-studied non-drug tools for falling asleep faster. The ritual also stops your brain from treating bedtime as another problem to solve.'
        },
        {
          label: 'Drift cue',
          title: 'Set the body up for sleep, then leave it alone',
          steps: [
            'With eyes closed, roll the eyes slowly three circles each way, then rest them looking slightly down.',
            'Keep the orb’s 4-7-8 rhythm — exhale like you are fogging a mirror, slow and quiet.',
            'Phone face down and out of reach. Clock turned away.',
            'Still awake after about 20 minutes? Get up, read in dim light until sleepy, then return to bed.'
          ],
          why: 'Getting out of bed when you are wide awake rebuilds the link between bed and sleep — stimulus control, the first-line behavioral therapy for insomnia. A bedroom at 18–19°C / 65–67°F and a cool head help you drift off.'
        }
      ]
    },
    {
      id: 'back-to-back',
      name: 'Back-to-Back Exhaustion',
      accent: '#10B981',
      icon: ICON_BATTERY,
      breath: 'box',
      breathLabel: 'Box breath',
      desc: 'Third shift in a row. Sleep debt is stacking and there are hours left to go — steady the body without dulling it.',
      doneLine: 'You showed up for yourself. Now plan the recovery sleep.',
      phases: [
        {
          label: 'Recharge basics',
          title: 'Water, blood flow, steady breath',
          steps: [
            'Stand or sit tall. 10 slow heel raises if you are on your feet, or 10 ankle pumps if seated.',
            'Drink a full glass of water now — dehydration amplifies fatigue and headaches.',
            'Box breathing with the orb: in 4, hold 4, out 4, hold 4. Keep the exhale even — steady, not sleepy.',
            'Cold water over your wrists and forearms for 20 seconds if you can get to a sink.'
          ],
          why: 'Box breathing steadies heart rate and attention without the drowsy drop that comes from very long exhales — exactly what you want mid-shift or before driving home after a run of nights.'
        },
        {
          label: 'Unglue the hips',
          title: 'Open the hips and upper back',
          steps: [
            'Standing forward fold: hinge from the hips with soft knees, let the head hang 30 seconds.',
            'Chest opener: clasp your hands behind your back, lift gently for 20 seconds, keep breathing.',
            'Hip-flexor lunge: step one foot back, tuck the pelvis, hold 30 seconds each side (the back knee can rest on the floor).',
            'Seated twist: sit tall, turn right for 15 seconds, then left for 15 seconds.'
          ],
          why: 'Back-to-back shifts lock the hips and upper back in one posture for hours. Thirty-second static holds bring blood back into stopped muscles and ease the low-back strain that builds across a run of shifts.'
        },
        {
          label: 'Eyes and next move',
          title: 'Cool the eyes, then plan the recovery',
          steps: [
            'Palming for 30 seconds, then 10 slow, full blinks.',
            '20-20-20: look at something 20 feet away for 20 seconds.',
            'Three rounds of box breathing with the orb — calm but alert.',
            'Recovery plan: set a real lights-out alarm for tonight and protect 7 hours or more after the last shift.'
          ],
          why: 'Recovery from stacked shifts is planned, not accidental. A fixed sleep window on the first free night is the strongest lever for paying back sleep debt — most adults need 7–9 hours (AASM / SRS).'
        }
      ]
    }
  ];

  /* ------------------------------------------------------------------------
     HELPERS
     ------------------------------------------------------------------------ */
  function pad2(n) { return String(n).padStart(2, '0'); }
  function mod(n, m) { m = m || 1440; return ((n % m) + m) % m; }
  function fmtClock(sec) {
    sec = Math.max(0, Math.round(sec));
    return pad2(Math.floor(sec / 60)) + ':' + pad2(sec % 60);
  }
  function fmtHM(mins) { mins = mod(Math.round(mins)); return pad2(Math.floor(mins / 60)) + ':' + pad2(mins % 60); }
  function fmt12(mins) {
    mins = mod(Math.round(mins));
    var h = Math.floor(mins / 60), m = mins % 60;
    var ap = h < 12 ? 'AM' : 'PM';
    var h12 = h % 12 || 12;
    return h12 + ':' + pad2(m) + ' ' + ap;
  }
  function durText(mins) {
    mins = Math.max(0, Math.round(mins));
    var h = Math.floor(mins / 60), m = mins % 60;
    if (h && m) return h + ' h ' + m + ' m';
    if (h) return h + ' h';
    return m + ' min';
  }
  function easeInOutSine(p) { return 0.5 - Math.cos(Math.PI * p) / 2; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ------------------------------------------------------------------------
     STATE SELECTOR
     ------------------------------------------------------------------------ */
  var currentState = STATES[0].id;

  function renderStates() {
    var wrap = $('#states');
    wrap.innerHTML = '';
    STATES.forEach(function (st, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'state-card';
      b.dataset.state = st.id;
      b.style.setProperty('--sc', st.accent);
      b.setAttribute('aria-pressed', 'false');
      b.innerHTML =
        '<span class="sc-top"><span class="sc-icon">' + st.icon + '</span><span class="sc-tag">0' + (i + 1) + '</span></span>' +
        '<span class="sc-name">' + st.name + '</span>' +
        '<span class="sc-desc">' + st.desc + '</span>' +
        '<span class="sc-foot"><span>' + st.breathLabel + '</span><span>3 phases</span><span>5:00</span></span>';
      b.addEventListener('click', function () { selectState(st.id); });
      wrap.appendChild(b);
    });
  }

  function selectState(id) {
    var st = STATES.filter(function (s) { return s.id === id; })[0] || STATES[0];
    currentState = st.id;
    $$('.state-card').forEach(function (c) {
      var on = c.dataset.state === st.id;
      c.classList.toggle('is-on', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var proto = $('#protocol');
    proto.style.setProperty('--accent', st.accent);
    $('#pb-name').textContent = st.name;
    $('#pb-breath').innerHTML = 'Breath pattern: <b>' + BREATHS[st.breath].name + '</b> · 3 phases · 5:00';
    $('#pb-phases').innerHTML = st.phases.map(function (p, i) {
      return '<li><span class="pn">0' + (i + 1) + '</span><span>' + p.label + '</span><span class="pt">' + PHASE_LABELS[i] + '</span></li>';
    }).join('');
    $('#session').style.setProperty('--accent', st.accent);
  }

  /* ------------------------------------------------------------------------
     RECORD / STREAK (localStorage only)
     ------------------------------------------------------------------------ */
  var STORE_KEY = 'shiftreset.v1.stats';
  function dayKey(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function loadStats() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      var o = raw ? JSON.parse(raw) : null;
      if (o && typeof o.total === 'number' && o.days && typeof o.days === 'object') return o;
    } catch (e) { /* storage unavailable — run in memory */ }
    return { total: 0, days: {} };
  }
  function saveStats(s) { try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch (e) { /* ignore */ } }
  function streakFrom(s) {
    var n = 0, d = new Date();
    if (!s.days[dayKey(d)]) d.setDate(d.getDate() - 1);
    while (s.days[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function recordSession() {
    var s = loadStats(), k = dayKey(new Date());
    s.total += 1;
    s.days[k] = (s.days[k] || 0) + 1;
    if (Object.keys(s.days).length > 400) {
      var keys = Object.keys(s.days).sort();
      while (keys.length > 400) { delete s.days[keys.shift()]; }
    }
    saveStats(s);
    return { total: s.total, today: s.days[k], streak: streakFrom(s) };
  }
  function renderRecord() {
    var s = loadStats(), el = $('#pb-record');
    if (!el) return;
    if (!s.total) { el.textContent = 'No resets yet — your first one starts the streak.'; return; }
    var st = streakFrom(s), today = s.days[dayKey(new Date())] || 0;
    el.innerHTML = 'Your record: <b>' + s.total + '</b> reset' + (s.total > 1 ? 's' : '') +
      ' · <b>' + st + '</b>-day streak' + (today ? ' · ' + today + ' today' : '');
  }

  /* ------------------------------------------------------------------------
     SESSION ENGINE
     ------------------------------------------------------------------------ */
  var S = { open: false, done: false, running: false, elapsed: 0, last: 0, raf: 0, state: null, phase: -1 };

  function openSession() {
    var st = STATES.filter(function (s) { return s.id === currentState; })[0] || STATES[0];
    S.state = st; S.elapsed = 0; S.phase = -1; S.running = true; S.done = false;
    S.last = performance.now();
    var b = BREATHS[st.breath];
    $('#s-state-name').textContent = st.name;
    $('#breath-legend').textContent = b.legend;
    $('#breath-cycle').textContent = 'Breath 1';
    $('#orb-word').textContent = 'Ready';
    $('#orb-num').textContent = '';
    $('#orb').style.setProperty('--s', '0.58');
    $('#session').style.setProperty('--accent', st.accent);
    $('#session').classList.remove('paused');
    $('#s-pause').textContent = 'Pause';
    $('#s-skip').disabled = false;
    $('#s-skip').textContent = 'Skip phase →';
    $('#session-inner').hidden = false;
    $('#session-done').hidden = true;
    $('#session').hidden = false;
    document.body.classList.add('lock');
    S.open = true;
    renderSession();
    cancelAnimationFrame(S.raf);
    S.raf = requestAnimationFrame(tick);
    window.setTimeout(function () { if (S.open && !S.done) { try { $('#s-pause').focus({ preventScroll: true }); } catch (e) {} } }, 80);
  }

  function tick(now) {
    if (!S.open || S.done) return;
    var dt = now - S.last;
    S.last = now;
    if (S.running) {
      if (dt > 0) S.elapsed = Math.min(TOTAL, S.elapsed + dt / 1000);
    }
    renderSession();
    if (S.elapsed >= TOTAL) { finishSession(); return; }
    S.raf = requestAnimationFrame(tick);
  }

  function renderSession() {
    if (!S.state) return;
    var e = S.elapsed, st = S.state, b = BREATHS[st.breath];

    $('#clock').textContent = fmtClock(Math.ceil(Math.max(0, TOTAL - e)));

    var pIdx = e < PHASE_BOUNDS[1] ? 0 : e < PHASE_BOUNDS[2] ? 1 : 2;
    if (pIdx !== S.phase) applyPhase(pIdx);

    for (var i = 0; i < 3; i++) {
      var a = PHASE_BOUNDS[i], z = PHASE_BOUNDS[i + 1];
      var pctW = clamp((e - a) / (z - a), 0, 1) * 100;
      var seg = document.getElementById('seg' + i);
      if (seg) seg.style.width = pctW.toFixed(1) + '%';
    }

    var leftInPhase = Math.max(0, PHASE_BOUNDS[pIdx + 1] - e);
    $('#phase-left').textContent = S.running
      ? 'Phase ' + (pIdx + 1) + ' of 3 · ' + fmtClock(Math.ceil(leftInPhase)) + ' left'
      : 'Paused · Phase ' + (pIdx + 1) + ' of 3';

    var cyc = b.cycle;
    var t = e % cyc;
    var acc = 0, step = b.steps[b.steps.length - 1], within = 0;
    for (var j = 0; j < b.steps.length; j++) {
      var s = b.steps[j];
      if (t < acc + s.dur) { step = s; within = t - acc; break; }
      acc += s.dur;
    }
    var p = clamp(within / step.dur, 0, 1);
    var scale;
    if (step.to !== step.from) scale = step.from + (step.to - step.from) * easeInOutSine(p);
    else scale = step.from;
    if (step.label === 'Hold') scale += Math.sin(e * 2.2) * 0.006;
    $('#orb').style.setProperty('--s', scale.toFixed(4));
    $('#orb-word').textContent = step.label;
    $('#orb-num').textContent = String(Math.max(1, Math.ceil(step.dur - within)));
    $('#breath-cycle').textContent = 'Breath ' + (Math.floor(e / cyc) + 1);

    var skip = $('#s-skip');
    if (pIdx === 2) { skip.disabled = true; skip.textContent = 'Final phase'; }
    else { skip.disabled = false; skip.textContent = 'Skip phase →'; }
  }

  function applyPhase(i) {
    S.phase = i;
    var st = S.state, ph = st.phases[i];
    $('#s-phase-count').textContent = 'Phase ' + (i + 1) + ' of 3';
    $('#ph-eyebrow').textContent = 'PHASE 0' + (i + 1) + ' / 03 · ' + PHASE_LABELS[i];
    $('#ph-title').textContent = ph.title;
    $('#ph-steps').innerHTML = ph.steps.map(function (txt, k) {
      return '<li><span class="step-n">' + (k + 1) + '</span><span>' + txt + '</span></li>';
    }).join('');
    $('#ph-why').innerHTML = '<b>Why it works — </b>' + ph.why;
    var card = $('#phase-card');
    card.classList.remove('swap');
    void card.offsetWidth;
    card.classList.add('swap');
    if (i > 0 && navigator.vibrate) { try { navigator.vibrate(35); } catch (err) { /* ignore */ } }
  }

  function togglePause() {
    if (!S.open || S.done) return;
    S.running = !S.running;
    $('#s-pause').textContent = S.running ? 'Pause' : 'Resume';
    $('#session').classList.toggle('paused', !S.running);
    if (S.running) S.last = performance.now();
    renderSession();
  }

  function skipPhase() {
    if (!S.open || S.done || S.phase < 0 || S.phase >= 2) return;
    S.elapsed = PHASE_BOUNDS[S.phase + 1];
    S.last = performance.now();
    renderSession();
  }

  function finishSession() {
    S.running = false; S.done = true;
    cancelAnimationFrame(S.raf);
    var stats = recordSession();
    $('#done-sub').textContent = S.state.doneLine;
    $('#done-today').textContent = String(stats.today);
    $('#done-streak').textContent = String(stats.streak);
    $('#done-total').textContent = String(stats.total);
    $('#session-inner').hidden = true;
    $('#session-done').hidden = false;
    renderRecord();
  }

  function closeSession() {
    cancelAnimationFrame(S.raf);
    S.open = false; S.running = false;
    $('#session').hidden = true;
    $('#session').classList.remove('paused');
    document.body.classList.remove('lock');
    var btn = $('#pb-start');
    if (btn) { try { btn.focus({ preventScroll: true }); } catch (e) {} }
  }

  function bindSession() {
    $('#pb-start').addEventListener('click', openSession);
    $('#s-pause').addEventListener('click', togglePause);
    $('#s-skip').addEventListener('click', skipPhase);
    $('#s-end').addEventListener('click', closeSession);
    $('#s-exit').addEventListener('click', closeSession);
    $('#done-close').addEventListener('click', closeSession);
    $('#done-again').addEventListener('click', function () { openSession(); });
    $('#done-calc').addEventListener('click', function () {
      closeSession();
      var el = document.getElementById('calculator');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('#done-pro-link').addEventListener('click', function (ev) {
      ev.preventDefault();
      closeSession();
      var el = document.getElementById('pro');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (history.replaceState) history.replaceState(null, '', '#pro');
    });

    document.addEventListener('keydown', function (ev) {
      if (!S.open) return;
      if (ev.key === 'Escape') { ev.preventDefault(); closeSession(); return; }
      if (ev.code === 'Space' || ev.key === ' ') {
        var ae = document.activeElement;
        var tag = ae && ae.tagName ? ae.tagName.toUpperCase() : '';
        if (tag !== 'BUTTON' && tag !== 'INPUT' && tag !== 'SELECT' && tag !== 'TEXTAREA' && tag !== 'A') {
          ev.preventDefault();
          if (!S.done) togglePause();
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     CAFFEINE CUTOFF & CIRCADIAN LIGHT CALCULATOR
     ------------------------------------------------------------------------ */
  var PATTERN_DEFAULTS = {
    day: { wake: '06:30', end: '17:00' },
    night: { wake: '15:00', end: '07:00' }
  };
  var calc = { pattern: 'day', wake: 390, end: 1020, dose: 95 };
  var lastPlan = null;

  function parseHM(v) {
    if (!v || typeof v !== 'string') return null;
    var parts = v.split(':');
    var h = parseInt(parts[0], 10), m = parseInt(parts[1], 10);
    if (isNaN(h) || isNaN(m)) return null;
    return mod(h * 60 + m);
  }

  function computePlan() {
    var pattern = calc.pattern, wake = calc.wake, end = calc.end, dose = calc.dose;
    var bed = pattern === 'day' ? mod(wake - 480) : mod(end + 120);
    var sleepMin = mod(wake - bed);
    var cutoff = mod(bed - 480);
    var hardStop = mod(bed - 360);
    var halfLife = mod(cutoff + 300);
    var brightEnd = mod(wake + 60);
    var dimStart = mod(bed - 150);
    var screensStart = mod(bed - 90);
    var blockDur = mod(bed - end);
    var residuePct = Math.pow(0.5, 8 / 5) * 100;
    var residueMg = Math.round(dose * Math.pow(0.5, 8 / 5));

    var rows;
    if (pattern === 'day') {
      rows = [
        { t: fmtHM(wake) + '–' + fmtHM(brightEnd), title: 'Bright anchor', text: 'Get 10–20 minutes of outdoor daylight — or sit by a bright 10,000-lux lamp — within the first hour after waking. Light is the strongest signal for your body clock.' },
        { t: fmtHM(dimStart) + '–' + fmtHM(bed), title: 'Wind-down light', text: 'Lamps only — overhead lights off, screens on night mode. Melatonin starts rising about 2–3 hours before sleep, and bright light delays it.' },
        { t: fmtHM(screensStart) + '–' + fmtHM(bed), title: 'Screens down', text: 'Blue-light glasses or no screens until lights out. Keep the last half hour quiet and dim.' }
      ];
    } else {
      rows = [
        { t: fmtHM(wake) + '–' + fmtHM(brightEnd), title: 'Bright anchor', text: 'This is your “morning.” Bright light in the first hour after waking boosts alertness for the coming night and anchors your clock to the night schedule.' },
        { t: fmtHM(end) + '–' + fmtHM(bed), title: 'Light block', text: 'Wraparound sunglasses on the commute home, then blackout blinds or an eye mask. Morning light after a night shift delays sleep.' },
        { t: fmtHM(dimStart) + '–' + fmtHM(bed), title: 'Wind-down light', text: 'Final hours before sleep: lamps only, screen brightness down, overhead lights off.' }
      ];
    }

    return {
      pattern: pattern, wake: wake, end: end, bed: bed, sleepMin: sleepMin,
      cutoff: cutoff, hardStop: hardStop, halfLife: halfLife, brightEnd: brightEnd,
      dimStart: dimStart, screensStart: screensStart, blockDur: blockDur,
      dose: dose, residueMg: residueMg, residuePct: residuePct, rows: rows
    };
  }

  function recalc() {
    var p = computePlan();
    lastPlan = p;

    /* Caffeine cutoff card */
    $('#c-cutoff').textContent = fmtHM(p.cutoff);
    $('#c-cutoff-sub').textContent = fmt12(p.cutoff) + ' · 8 hours before your ' + fmt12(p.bed) + ' bedtime';
    $('#c-hardstop').textContent = fmtHM(p.hardStop);
    $('#c-halflife').textContent = fmtHM(p.halfLife);
    $('#c-residue').innerHTML = 'A ' + p.dose + ' mg drink at ' + fmtHM(p.cutoff) + ' still leaves about <b>' + p.residueMg + ' mg (' + Math.round(p.residuePct) + '%)</b> in your system at bedtime (' + fmtHM(p.bed) + ') — assuming a 5-hour half-life.';

    var now = new Date();
    var nowMin = now.getHours() * 60 + now.getMinutes();
    var dCut = p.cutoff - nowMin;
    if (dCut > 720) dCut -= 1440;
    if (dCut < -720) dCut += 1440;
    var stEl = $('#c-status');
    if (Math.abs(dCut) <= 5) {
      stEl.textContent = 'Your cutoff is right now (' + fmtHM(nowMin) + ') — make this your last cup.';
      stEl.className = 'status-pill warn';
    } else if (dCut > 0) {
      stEl.textContent = durText(dCut) + ' until your caffeine cutoff (device time ' + fmtHM(nowMin) + ').';
      stEl.className = 'status-pill';
    } else {
      stEl.textContent = 'Today’s cutoff passed ' + durText(-dCut) + ' ago — decaf or half-caf from here.';
      stEl.className = 'status-pill warn';
    }

    /* Sleep window card */
    $('#c-sleep').textContent = fmtHM(p.bed) + ' – ' + fmtHM(p.wake);
    $('#c-hours').textContent = (p.sleepMin / 60).toFixed(1) + ' h';
    $('#c-wind').textContent = fmtHM(p.dimStart);
    $('#c-screens').textContent = fmtHM(p.screensStart);
    var badge = $('#c-badge'), note = $('#c-sleep-note');
    var nightNote = p.pattern === 'night' ? ' Core sleep after a night shift is often shorter than 7 h — a 20–30 minute nap before your next shift can top it up.' : '';
    if (p.sleepMin === 0 || p.sleepMin > 840) {
      badge.className = 'badge short';
      badge.textContent = 'Check your times';
      note.textContent = 'These two times leave ' + (p.sleepMin / 60).toFixed(1) + ' h between bedtime and wake-up. Adjust the wake-up or shift-end time to match your real schedule.' + nightNote;
    } else if (p.sleepMin < 420) {
      badge.className = 'badge short';
      badge.textContent = 'Short — under 7 h';
      note.textContent = 'Below the 7 h minimum most adults need. If this is your regular pattern, protect one longer sleep or a short nap.' + nightNote;
    } else if (p.sleepMin > 540) {
      badge.className = 'badge long';
      badge.textContent = 'Long — over 9 h';
      note.textContent = 'More than 9 h in bed is fine for paying back sleep after stacked shifts — a steady 7–9 h window is easier on the body clock.' + nightNote;
    } else {
      badge.className = 'badge ok';
      badge.textContent = 'In the 7–9 h range';
      note.textContent = 'Within the 7–9 h recommended for adults (AASM / SRS). Keep the same window on your days off where you can.' + nightNote;
    }

    /* Light rows */
    var lightWrap = $('#c-light');
    lightWrap.innerHTML = p.rows.map(function (r) {
      return '<li><span class="lt-time">' + r.t + '</span><div><div class="lt-title">' + r.title + '</div><div class="lt-text">' + r.text + '</div></div></li>';
    }).join('');

    renderTimeline(p);
  }

  function renderTimeline(p) {
    var tl = $('#c-timeline');
    tl.innerHTML = '';
    var pct = function (m) { return (mod(m) / 1440 * 100).toFixed(3) + '%'; };

    [360, 720, 1080].forEach(function (t) {
      var tick = document.createElement('span');
      tick.className = 'tl-tick';
      tick.style.left = pct(t);
      tl.appendChild(tick);
    });

    function addSeg(start, dur, cls) {
      if (dur <= 0) return;
      start = mod(start);
      var pieces = [];
      if (start + dur <= 1440) pieces.push([start, dur]);
      else { pieces.push([start, 1440 - start]); pieces.push([0, dur - (1440 - start)]); }
      pieces.forEach(function (pc) {
        if (pc[1] <= 0) return;
        var el = document.createElement('span');
        el.className = 'tseg ' + cls;
        el.style.left = (pc[0] / 1440 * 100) + '%';
        el.style.width = (pc[1] / 1440 * 100) + '%';
        tl.appendChild(el);
      });
    }

    addSeg(p.bed, p.sleepMin, 'sleep');
    addSeg(p.bed - 150, 150, 'dim');
    if (p.pattern === 'night') addSeg(p.end, p.blockDur, 'block');
    addSeg(p.wake, 60, 'bright');

    var mk = document.createElement('span');
    mk.className = 'mk cutoff';
    mk.style.left = pct(p.cutoff);
    mk.title = 'Caffeine cutoff ' + fmtHM(p.cutoff);
    tl.appendChild(mk);

    var now = new Date();
    var nowMin = now.getHours() * 60 + now.getMinutes();
    var nk = document.createElement('span');
    nk.className = 'mk now';
    nk.style.left = pct(nowMin);
    nk.title = 'Now ' + fmtHM(nowMin);
    tl.appendChild(nk);

    tl.setAttribute('aria-label',
      '24-hour plan. Sleep ' + fmtHM(p.bed) + ' to ' + fmtHM(p.wake) + '. Bright light ' + fmtHM(p.wake) + ' to ' + fmtHM(p.brightEnd) +
      '. Caffeine cutoff ' + fmtHM(p.cutoff) + '.');

    var axis = $('#c-axis');
    axis.innerHTML = '';
    [0, 360, 720, 1080, 1440].forEach(function (t) {
      var s = document.createElement('span');
      s.style.left = (t / 1440 * 100) + '%';
      s.textContent = t === 1440 ? '24:00' : fmtHM(t);
      axis.appendChild(s);
    });

    var legend = [
      { c: 'linear-gradient(180deg,#9B8CFB,#6D5EF0)', t: 'Sleep ' + fmtHM(p.bed) + '–' + fmtHM(p.wake) },
      { c: 'linear-gradient(180deg,#34D399,#10B981)', t: 'Bright light ' + fmtHM(p.wake) + '–' + fmtHM(p.brightEnd) },
      p.pattern === 'night'
        ? { c: 'linear-gradient(180deg,#67E8F9,#22D3EE)', t: 'Light block ' + fmtHM(p.end) + '–' + fmtHM(p.bed) }
        : { c: 'repeating-linear-gradient(135deg,rgba(34,211,238,.6) 0 3px,rgba(34,211,238,.25) 3px 6px)', t: 'Wind-down ' + fmtHM(p.dimStart) + '–' + fmtHM(p.bed) },
      { c: '#FB7185', t: 'Caffeine cutoff ' + fmtHM(p.cutoff) }
    ];
    $('#c-legend').innerHTML = legend.map(function (l) {
      return '<li><i style="background:' + l.c + '"></i>' + l.t + '</li>';
    }).join('');
  }

  function planText(p) {
    var lines = [];
    lines.push('ShiftReset — today’s plan (' + (p.pattern === 'night' ? 'Night shift' : 'Day / evening shift') + ')');
    lines.push('Sleep window: ' + fmtHM(p.bed) + '–' + fmtHM(p.wake) + ' (' + (p.sleepMin / 60).toFixed(1) + ' h)');
    lines.push('Caffeine cutoff: ' + fmtHM(p.cutoff) + ' · hard stop: ' + fmtHM(p.hardStop));
    lines.push('Bright light: ' + fmtHM(p.wake) + '–' + fmtHM(p.brightEnd));
    p.rows.forEach(function (r) {
      if (r.title === 'Bright anchor') return;
      lines.push(r.title + ': ' + r.t);
    });
    lines.push('—');
    lines.push('Calculated with ShiftReset · https://jenifersu00-maker.github.io/global-apps/shift-reset/');
    return lines.join('\n');
  }

  var toastTimer = 0;
  function toast(msg) {
    var el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { el.classList.remove('show'); }, 2600);
  }

  function copyPlan() {
    if (!lastPlan) return;
    var txt = planText(lastPlan);
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = txt;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove();
      toast(ok ? 'Plan copied to clipboard' : 'Could not copy automatically — please copy manually');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { toast('Plan copied to clipboard'); }, fallback);
    } else fallback();
  }

  function setPattern(p) {
    calc.pattern = p;
    $$('.seg-btn').forEach(function (b) {
      var on = b.dataset.pattern === p;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var d = PATTERN_DEFAULTS[p];
    $('#in-wake').value = d.wake;
    $('#in-end').value = d.end;
    calc.wake = parseHM(d.wake);
    calc.end = parseHM(d.end);
    recalc();
  }

  function bindCalc() {
    $$('.seg-btn').forEach(function (b) {
      b.addEventListener('click', function () { setPattern(b.dataset.pattern); });
    });
    $('#in-wake').addEventListener('input', function () { var v = parseHM(this.value); if (v !== null) { calc.wake = v; recalc(); } });
    $('#in-wake').addEventListener('change', function () { var v = parseHM(this.value); if (v !== null) { calc.wake = v; recalc(); } });
    $('#in-end').addEventListener('input', function () { var v = parseHM(this.value); if (v !== null) { calc.end = v; recalc(); } });
    $('#in-end').addEventListener('change', function () { var v = parseHM(this.value); if (v !== null) { calc.end = v; recalc(); } });
    $('#in-dose').addEventListener('change', function () { calc.dose = parseInt(this.value, 10) || 95; recalc(); });
    $('#copy-plan').addEventListener('click', copyPlan);
  }

  /* ------------------------------------------------------------------------
     PRO CHECKOUT SLOT
     ------------------------------------------------------------------------ */
  function bindPro() {
    var btn = $('#buy-pro'), note = $('#buy-note');
    btn.addEventListener('click', function () {
      if (CHECKOUT_URL) {
        window.open(CHECKOUT_URL, '_blank', 'noopener,noreferrer');
      } else {
        note.hidden = false;
        note.textContent = 'Checkout is not live yet — ShiftReset Pro is still being set up. The four 5-minute resets and the Caffeine & Light Calculator stay fully open in the meantime, and nothing has been charged.';
      }
    });
  }

  /* ------------------------------------------------------------------------
     INIT
     ------------------------------------------------------------------------ */
  function init() {
    renderStates();
    selectState('post-night');
    renderRecord();
    bindSession();
    bindCalc();
    setPattern('day');
    bindPro();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
