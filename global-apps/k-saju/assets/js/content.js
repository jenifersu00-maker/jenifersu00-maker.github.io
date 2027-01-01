/* ============================================================
   StarPath K-Saju — editorial content (100% English)
   ============================================================ */
(function (root) {
  'use strict';

  var ELEMENT = {
    Wood: {
      color: '#4FAE7C', glow: 'rgba(79,174,124,.45)', hanja: '木', verb: 'Growth',
      colorName: 'Deep Emerald', colorHex: '#0F5132', swatch: '#1E7A4D',
      direction: 'East', dirDeg: 90,
      hours: '7:00–9:00 AM', hourBranch: 'Mao (Rabbit) hour',
      cultivate: 'Add green, movement and growth — time outdoors, learning something new, and one brave beginning.',
      foods: 'Bitter greens, citrus, vinegar, sprouts. Walk daily and spend twenty minutes among trees.',
      careers: 'Teaching, writing, wellness, publishing, sustainability, design, law.'
    },
    Fire: {
      color: '#E0564C', glow: 'rgba(224,86,76,.45)', hanja: '火', verb: 'Visibility',
      colorName: 'Crimson', colorHex: '#9E1B2B', swatch: '#B3172B',
      direction: 'South', dirDeg: 180,
      hours: '11:00 AM–1:00 PM', hourBranch: 'Wu (Horse) hour',
      cultivate: 'Add warmth and visibility — morning sunlight, real company, and the courage to be seen.',
      foods: 'Bitter greens, berries, dark chocolate in small doses. Seek morning sun and never skip breakfast.',
      careers: 'Media, marketing, performance, startups, communications, coaching, energy.'
    },
    Earth: {
      color: '#C9924E', glow: 'rgba(201,146,78,.45)', hanja: '土', verb: 'Stability',
      colorName: 'Burnished Bronze', colorHex: '#8A5A2B', swatch: '#A8692F',
      direction: 'Southwest', dirDeg: 225,
      hours: '1:00–3:00 PM', hourBranch: 'Wei (Goat) hour',
      cultivate: 'Add stability — routine, warm meals, and the ground under your feet.',
      foods: 'Root vegetables, millet, pumpkin, soup. Keep regular meal times and one slow daily ritual.',
      careers: 'Real estate, hospitality, operations, HR, agriculture, construction, insurance.'
    },
    Metal: {
      color: '#D8CDBB', glow: 'rgba(216,205,187,.4)', hanja: '金', verb: 'Precision',
      colorName: 'Champagne Gold', colorHex: '#C9A96A', swatch: '#D4B87E',
      direction: 'West', dirDeg: 270,
      hours: '5:00–7:00 PM', hourBranch: 'You (Rooster) hour',
      cultivate: 'Add structure — clear rules, clean spaces, and decisions made without hedging.',
      foods: 'Pears, almonds, white beans, ginger. Clear the clutter and breathe deeply.',
      careers: 'Finance, engineering, law, consulting, aviation, manufacturing, luxury goods.'
    },
    Water: {
      color: '#5E8FE8', glow: 'rgba(94,143,232,.45)', hanja: '水', verb: 'Depth',
      colorName: 'Midnight Navy', colorHex: '#1B2A4A', swatch: '#22366B',
      direction: 'North', dirDeg: 0,
      hours: '9:00–11:00 PM', hourBranch: 'Hai (Pig) hour',
      cultivate: 'Add depth and rest — water nearby, travel, solitude, and unhurried thought.',
      foods: 'Black beans, seaweed, bone broth, blueberries. Sleep earlier and walk beside water.',
      careers: 'Trade, travel, logistics, research, markets, entertainment, writing.'
    }
  };

  // Day Master profiles, indexed by stem (0 甲 … 9 癸)
  var DAY_MASTER = [
    { title: 'The Cedar', essence: 'You grow upward, straight and visible — the pillar other people lean on.',
      gift: 'You lead by principle, plant long-term projects, and keep promises long after enthusiasm fades. People follow your direction because it is steady.',
      shadow: 'Rigidity. You can refuse to bend when bending is the smartest move, and carry responsibility that was never yours alone.',
      traits: ['Leadership', 'Integrity', 'Vision'] },
    { title: 'The Climbing Vine', essence: 'You thrive by adapting — finding the light through any gap and turning obstacles into trellises.',
      gift: 'Diplomatic, resourceful and quietly persistent, you read the room before anyone speaks and build alliances that outlast stronger rivals.',
      shadow: 'Over-accommodating. You may bend so often that you lose the thread of what you actually want.',
      traits: ['Adaptability', 'Charm', 'Persistence'] },
    { title: 'The Sun', essence: 'You are warmth at full wattage — open, generous, and impossible to overlook.',
      gift: 'Your enthusiasm gives others permission to be bold. You share credit, spark ideas, and light up rooms without trying.',
      shadow: 'Burnout and impatience. You can give your energy away until nothing is left for the quiet upkeep of your own life.',
      traits: ['Radiance', 'Generosity', 'Drive'] },
    { title: 'The Candle Flame', essence: 'You are concentrated warmth — a small flame that turns a room into a home.',
      gift: 'Intuitive and perceptive, you notice what others miss, illuminate details with care, and make people feel truly seen.',
      shadow: 'Flicker. Your sensitivity can turn into second-guessing; guard your flame from people and habits that dim it.',
      traits: ['Intuition', 'Warmth', 'Focus'] },
    { title: 'The Mountain', essence: 'You are grounded, immovable, and slow to trust — but once you commit, you become shelter for everyone.',
      gift: 'Reliable in a crisis, you turn chaos into structure and stay calm when others panic. Your word is a contract.',
      shadow: 'Stubbornness and heaviness. You may hold on to old plans or old grudges long after they should be released.',
      traits: ['Reliability', 'Composure', 'Grit'] },
    { title: 'The Garden Soil', essence: 'You are fertile earth — quiet, nurturing, and the place where good things are grown.',
      gift: 'Patient and practical, you cultivate people and projects with care; your attention makes everything around you more fruitful.',
      shadow: 'Overthinking and self-effacement. You may give so much to others that your own harvest comes last.',
      traits: ['Nurture', 'Patience', 'Care'] },
    { title: 'The Forged Blade', essence: 'You are decisive force — sharp, principled, and built to cut through confusion.',
      gift: 'Courageous and direct, you make hard calls without flinching and bring clarity where others hesitate.',
      shadow: 'Bluntness. Your honesty can land as a blade; the same edge that protects can wound the people closest to you.',
      traits: ['Decisiveness', 'Courage', 'Clarity'] },
    { title: 'The Jewel', essence: 'You are refined metal — precision, taste, and a quiet standard of excellence.',
      gift: 'Detail-oriented with an instinct for quality and beauty, you elevate everything you touch and notice the flaw before anyone else.',
      shadow: 'Perfectionism. You can polish past the point of progress, or measure your worth against an impossible standard.',
      traits: ['Refinement', 'Discernment', 'Precision'] },
    { title: 'The Ocean', essence: 'You are deep, moving water — endlessly curious, expansive, and hard to contain.',
      gift: 'Adaptive and visionary, you see around corners and carry big currents of ideas; you rarely lose your course for long.',
      shadow: 'Restlessness. You may surge in a new direction before the first one has landed.',
      traits: ['Vision', 'Adaptability', 'Depth'] },
    { title: 'The Morning Rain', essence: 'You are subtle water — gentle, instinctive, and quietly penetrating.',
      gift: 'Empathetic and imaginative, you sense what is unspoken and renew tired people simply by being near them.',
      shadow: 'Absorption. You may take on other people\u2019s weather as your own; boundaries keep your rain for the gardens you choose.',
      traits: ['Empathy', 'Imagination', 'Renewal'] }
  ];

  var YEAR2027 = {
    name: 'Year of the Fire Goat',
    hanja: '丁未',
    pinyin: 'Ding Wei',
    intro: '2027 is 丁未, the Year of the Fire Goat — the third and gentlest Fire year in a row. After the blaze of 2026, the Fire settles into 丁: not a bonfire, but a lantern. It is a year for finishing what was started, refining the craft, and moving with patience. The Goat\u2019s Earth rewards care, taste and loyalty — and quietly punishes haste.',
    categories: {
      Wealth: {
        title: 'The Harvest Year',
        sector: 'Wealth sector',
        lead: 'Fire is what Water controls — so 2027 lands in your Wealth sector. Money, resources and results set in motion earlier come up for collection.',
        summary: 'Ask for the raise, raise your prices, finish the project and send the invoice. This year rewards the deal you can sign, not the one you keep imagining.',
        make: ['Price your work from value, not from fear.', 'Put a number on every favour and every deliverable.', 'Collect the invoices and follow up twice.'],
        watch: ['Big spending dressed up as investment.', 'A windfall that arrives without a plan.']
      },
      Output: {
        title: 'The Spotlight Year',
        sector: 'Output sector',
        lead: 'Your element feeds Fire, so 2027 sits in your Output sector: expression, creativity, visibility, and work that carries your name.',
        summary: 'Publish, pitch, teach, launch. Output years reward showing the work more than polishing it. Say yes to the stage, the essay, the demo.',
        make: ['Ship something public every month.', 'Teach what you already know.', 'Let other people quote you.'],
        watch: ['Polishing forever instead of publishing.', 'Fast brilliant ideas that never get a container.']
      },
      Resource: {
        title: 'The Refuel Year',
        sector: 'Resource sector',
        lead: 'The year\u2019s Fire feeds your Earth — 2027 is your Resource sector: support, learning, mentors, credentials, and the quiet rebuilding of your reserves.',
        summary: 'Study something formal. Ask for help. Rest without guilt. Sign up for the course, find the mentor, take the time — this year pays you back in foundations.',
        make: ['Enrol in one serious course or certification.', 'Ask one person you admire for advice.', 'Protect one full day of rest each week.'],
        watch: ['Overthinking instead of enrolling.', 'Collecting advice and never acting on it.']
      },
      Influence: {
        title: 'The Forged Year',
        sector: 'Influence sector',
        lead: 'Fire tempers Metal — 2027 lands in your Influence sector: authority, pressure, accountability, and the title you have been preparing for.',
        summary: 'Take the responsibility. Apply for the role, lead the team, sign the commitment. Pressure this year is not punishment; it is a forge.',
        make: ['Apply for the role before you feel ready.', 'Take the deadline and make it public.', 'Keep your word in small things.'],
        watch: ['Carrying every pressure alone.', 'Winning the argument and losing the room.']
      },
      Peer: {
        title: 'The Mirror Year',
        sector: 'Identity sector',
        lead: 'You are Fire, and so is 2027 — the year arrives in your own element: identity, independence, competition and collaboration.',
        summary: 'Back yourself. Start the thing that has your name on it. Choose collaborators who sharpen you, not those who only echo you.',
        make: ['Put your name on the work.', 'Choose one peer who sharpens you.', 'Say no to one comparison trap.'],
        watch: ['Spending to prove a point.', 'Confusing momentum with direction.']
      }
    },
    polarityNote: {
      'Direct Wealth': 'Direct Wealth (same polarity): steady income, salary, contracts — build the boring foundation.',
      'Indirect Wealth': 'Indirect Wealth (opposite polarity): windfalls, side bets, new markets — exciting, but cap your exposure.',
      'Direct Output': 'Direct Output: authentic, patient craft that compounds.',
      'Indirect Output': 'Indirect Output: brilliant, fast, rebellious ideas — exciting, but prone to burnout and bluntness. Keep a container.',
      'Direct Resource': 'Direct Resource: steady support, teachers, institutional backing.',
      'Indirect Resource': 'Indirect Resource: intuitive leaps and unconventional study — brilliant, but can drift into overthinking.',
      'Direct Officer': 'Direct Officer: honourable authority, promotion, fair rules.',
      'Seven Killings': 'Seven Killings (same polarity): high-pressure challenges and strong rivals — you grow fastest under fire, so protect your health and your temper.',
      'Companion': 'Companion (same polarity): confidence, allies, momentum — the year feels like coming home.',
      'Rival': 'Rival (opposite polarity): competition and comparison — watch the urge to prove yourself by spending.'
    },
    branchLines: {
      Output: 'The Goat\u2019s Earth branch is your Output element — your self-expression turns into visible results (and income) when you actually ship.',
      Wealth: 'The Goat\u2019s Earth branch carries your Wealth element — expression turns into income once you attach a price to it.',
      Peer: 'The Goat\u2019s Earth branch adds peers and allies — your fuel this year is other people, so choose your circle with care.',
      Resource: 'The Goat\u2019s Earth branch feeds you — this year\u2019s pressure arrives with a teacher, a mentor or a structure that supports you.',
      Influence: 'The Goat\u2019s Earth branch applies pressure and accountability — a deadline, a boss or a title that asks for more of you.'
    }
  };

  var MONTH_ADVICE = {
    Wealth: 'Money conversations move — negotiate, invoice, and ask for the price you are worth.',
    Output: 'Show the work — publish, pitch, or launch something with your name on it.',
    Resource: 'Refill — study, rest, and let a mentor or institution back you.',
    Influence: 'Step up — deadlines, titles and pressure push you forward.',
    Peer: 'Ally and compete — build with peers, and do not spend to prove a point.'
  };

  var DECADE_THEME = {
    Wealth: 'Harvest and negotiate — income, deals, and the price of your work.',
    Output: 'Express and ship — visibility, craft, and work with your name on it.',
    Resource: 'Study and restore — support, credentials, and quiet foundations.',
    Influence: 'Rise and carry weight — title, duty, and the forge of pressure.',
    Peer: 'Ally and compete — identity, peers, and the courage to back yourself.'
  };

  // Day-branch (spouse palace) readings, indexed by branch 0 子 … 11 亥
  var LOVE_BY_BRANCH = [
    'A restless, clever heart at home — you need a partner who keeps up mentally and gives you room to roam.',
    'Loyal and steady in love; slow to open, but devoted once you do. Patience is your love language.',
    'You love bravely and protect fiercely; your partner gets a champion — and someone who needs their own adventures.',
    'Gentle, romantic and diplomatic; you thrive on softness, beauty, and a home that feels like a sanctuary.',
    'You want a love with vision and a project partner; small talk bores you, shared ambition binds you.',
    'Magnetic and private; you reveal yourself slowly. Trust is everything, and once given, it runs deep.',
    'Passionate, social, and honest to a fault; you need a partner who can ride the highs and give the truth straight back.',
    'Tender, artistic, and quietly stubborn; you flourish with kindness, beauty, and a partner who gives you time.',
    'Playful and quick; you need a partner with humour and independence — someone who is fun to outsmart.',
    'Discerning and devoted; you show love through care and standards. Praise matters more to you than you admit.',
    'Loyal to the bone, you want a love that is honest and safe; your partner must earn your trust and keep it.',
    'Generous and sensual, you love wholeheartedly; you need warmth, ease, and someone who values your softness.'
  ];

  var CHAPTERS = [
    { no: 'I', title: 'Your Day Master, Decoded', desc: 'The Ten-God map of your chart — how your Year, Month and Hour stems shape the way you work, love and decide.' },
    { no: 'II', title: '2027 Month-by-Month Timeline', desc: 'All twelve solar months of the Fire Goat year, dated and rated — the windows to launch, negotiate and rest.' },
    { no: 'III', title: 'Wealth & Career', desc: 'Where your money element sits, which industries answer your Day Master, and the one money habit 2027 asks of you.' },
    { no: 'IV', title: 'Love & Bonds', desc: 'A reading of your Day Branch — the spouse palace — and what it says about the partner who fits your life.' },
    { no: 'V', title: 'Vitality & Balance', desc: 'The element your chart is light on, with traditional foods, habits and hours that restore it.' },
    { no: 'VI', title: 'Your 2027–2036 Roadmap', desc: 'Ten years of annual pillars, each translated into a single clear theme so you can plan beyond this year.' },
    { no: 'VII', title: 'Your Lucky Keys', desc: 'The colours, directions, hours and power month that repeat through your chart — yours to keep.' }
  ];

  var FAQ = [
    { q: 'What is K-Saju?', a: 'K-Saju (Four Pillars of Destiny, or BaZi in Chinese) is a 1,000-year-old East Asian tradition that reads a birth moment as four pairs of characters — Year, Month, Day and Hour. Each pair combines one of ten Heavenly Stems and one of twelve Earthly Branches, giving eight characters in total. From them we read your core element (the Day Master), the balance of the five elements, and how the energy of the coming year meets your chart.' },
    { q: 'How accurate is the calculation?', a: 'Your pillar chart is calculated in your browser from your birth date, time and time zone. Year and month boundaries follow the exact astronomical solar terms (the moment the Sun reaches 315° for the start of spring, and so on), accurate to within a few minutes. Your day pillar follows the 60-day cycle anchored to the Julian Day Number. If you were born within a few minutes of a solar-term boundary, add an hour to your birth time and compare results.' },
    { q: 'Do I need my exact birth time?', a: 'No. Without a birth time you still get the three pillars (Year, Month, Day), your Day Master, the five-element balance, the 2027 summary and today\u2019s lucky keys. Add your birth time to complete the Hour pillar — it refines the element balance and adds your Ten-God map.' },
    { q: 'Which time zone should I pick?', a: 'Choose the time zone where you were born, not where you live now. Use the standard offset that applied on your birth date (if daylight saving was in force, pick the offset that was actually in effect).' },
    { q: 'Is this fortune-telling?', a: 'It is a cultural, reflective practice — we present it the way you might read a personality typology or a good horoscope: as a lens for thinking about your year, not a prediction of fixed events. StarPath K-Saju is for entertainment and self-reflection. Financial, medical and legal decisions should never rest on it.' },
    { q: 'How do I get the Full 2027 Blueprint?', a: 'The free reading gives you your chart, Day Master, element balance, 2027 summary and today\u2019s lucky keys. The Full 2027 Blueprint opens seven chapters — including the month-by-month timeline and the decade roadmap — for a one-time payment of $9.99, with no subscription.' }
  ];

  root.SPContent = {
    ELEMENT: ELEMENT,
    DAY_MASTER: DAY_MASTER,
    YEAR2027: YEAR2027,
    MONTH_ADVICE: MONTH_ADVICE,
    DECADE_THEME: DECADE_THEME,
    LOVE_BY_BRANCH: LOVE_BY_BRANCH,
    CHAPTERS: CHAPTERS,
    FAQ: FAQ
  };
})(typeof window !== 'undefined' ? window : globalThis);
