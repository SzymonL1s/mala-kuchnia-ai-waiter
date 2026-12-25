// Mała Kuchnia demo: menu, "what should we avoid?" choices, mood / zodiac / sky questions for the AI Connect chat,
// and tonight's moon and sun over Berlin, computed in the browser. Plain JS, no build step, no external API.
(function () {
  'use strict';

  /* ---------------------------------------------------------------- Menu (same items as in the chat's system instruction) */
  var MENU = [
    { cat: 'Starters', name: 'Beetroot carpaccio', price: 8.5, desc: 'Roasted beetroot, horseradish cream, toasted walnuts, dill.', tags: ['vegetarian'], allergens: ['milk', 'nuts'] },
    { cat: 'Starters', name: 'Herring in dill cream', price: 9, desc: 'Matjas herring, apple, red onion, dill cream, rye bread.', tags: [], allergens: ['fish', 'milk', 'gluten'] },
    { cat: 'Starters', name: 'Pumpkin & ginger soup', price: 7.5, desc: 'Roasted pumpkin, ginger, toasted pumpkin seeds.', tags: ['vegan', 'vegetarian', 'gluten-free'], allergens: [] },
    { cat: 'Mains', name: 'Pierogi ruskie', price: 12.5, desc: 'Dumplings with potato and twaróg cheese, fried onion, sour cream.', tags: ['vegetarian'], allergens: ['gluten', 'eggs', 'milk'] },
    { cat: 'Mains', name: 'Kotlet schabowy', price: 16.5, desc: 'Breaded pork cutlet, mashed potatoes, cucumber salad with mustard dressing.', tags: [], allergens: ['pork', 'gluten', 'eggs', 'mustard'] },
    { cat: 'Mains', name: 'Beef goulash with potato dumplings', price: 17, desc: 'Slow-cooked beef, paprika, celery root, potato dumplings.', tags: [], allergens: ['beef', 'gluten', 'celery'] },
    { cat: 'Mains', name: 'Pan-fried trout', price: 18.5, desc: 'Butter, dill, boiled potatoes, lemon.', tags: ['gluten-free'], allergens: ['fish', 'milk'] },
    { cat: 'Mains', name: 'Wild mushroom risotto', price: 15.5, desc: 'Porcini and button mushrooms, thyme, vegetarian hard cheese.', tags: ['vegetarian', 'gluten-free'], allergens: ['milk'] },
    { cat: 'Mains', name: 'Vegan bigos with potatoes', price: 13.5, desc: 'Sauerkraut, mushrooms, prunes, smoked paprika.', tags: ['vegan', 'vegetarian', 'gluten-free'], allergens: [] },
    { cat: 'Mains', name: 'Spicy pork gołąbki', price: 14.5, desc: 'Cabbage rolls with pork and rice, chili tomato sauce.', tags: ['spicy'], allergens: ['pork'] },
    { cat: 'Mains', name: 'Garlic butter prawns', price: 16, desc: 'Prawns, garlic, parsley, rye bread.', tags: [], allergens: ['shellfish', 'milk', 'gluten'] },
    { cat: 'Mains', name: 'Peanut & soy tofu noodles', price: 13.5, desc: 'Rice noodles, tofu, peanut-soy chili sauce, spring onion.', tags: ['vegan', 'vegetarian', 'gluten-free', 'spicy'], allergens: ['peanuts', 'soy'] },
    { cat: 'Sides', name: 'Sesame cucumber & radish salad', price: 6.5, desc: 'Cucumber, radish, rice vinegar, toasted sesame.', tags: ['vegan', 'vegetarian', 'gluten-free'], allergens: ['sesame'] },
    { cat: 'Desserts', name: 'Baked sernik', price: 6.5, desc: 'Polish cheesecake with berry compote.', tags: ['vegetarian'], allergens: ['milk', 'eggs', 'gluten'] },
    { cat: 'Drinks', name: 'Apple-cherry kompot', price: 3.5, desc: 'Homemade fruit drink, warm or cold.', tags: ['vegan', 'vegetarian', 'gluten-free'], allergens: [] },
    { cat: 'Drinks', name: 'House lager', price: 4.5, desc: 'Crisp lager, 0.5 l.', tags: ['alcohol'], allergens: ['gluten'] },
    { cat: 'Drinks', name: 'Spiced apple punch', price: 5.5, desc: 'Warm apple juice, cinnamon, cloves; ask for it with a shot of rum.', tags: [], allergens: [], note: 'Non-alcoholic version: vegan, gluten-free. With rum: contains alcohol.' },
  ];

  var TAG_CLASS = { vegan: 'vegan', vegetarian: 'veg', 'gluten-free': 'gf', spicy: 'spicy', alcohol: 'alcohol' };

  function euro(n) { return '€' + n.toFixed(2); }

  function renderMenu() {
    var grid = document.getElementById('menu-grid');
    if (!grid) return;
    var cats = [];
    MENU.forEach(function (item) { if (cats.indexOf(item.cat) < 0) cats.push(item.cat); });
    cats.forEach(function (cat) {
      var sec = document.createElement('div');
      sec.className = 'menu-cat';
      var h = document.createElement('h3');
      h.textContent = cat;
      sec.appendChild(h);
      MENU.filter(function (i) { return i.cat === cat; }).forEach(function (item) {
        var row = document.createElement('article');
        row.className = 'dish';
        var top = document.createElement('div');
        top.className = 'dish-top';
        var name = document.createElement('h4');
        name.textContent = item.name;
        var price = document.createElement('span');
        price.className = 'price';
        price.textContent = euro(item.price);
        top.appendChild(name); top.appendChild(price);
        var desc = document.createElement('p');
        desc.className = 'dish-desc';
        desc.textContent = item.desc;
        var meta = document.createElement('p');
        meta.className = 'dish-meta';
        item.tags.forEach(function (t) {
          var s = document.createElement('span');
          s.className = 'tag ' + (TAG_CLASS[t] || '');
          s.textContent = t;
          meta.appendChild(s);
        });
        var al = document.createElement('span');
        al.className = 'allergens';
        al.textContent = item.allergens.length ? 'Contains: ' + item.allergens.join(', ') : 'No listed allergens';
        meta.appendChild(al);
        row.appendChild(top); row.appendChild(desc); row.appendChild(meta);
        if (item.note) {
          var note = document.createElement('p');
          note.className = 'dish-note';
          note.textContent = item.note;
          row.appendChild(note);
        }
        sec.appendChild(row);
      });
      grid.appendChild(sec);
    });
  }

  /* ---------------------------------------------------------------- Sky: moon phase, moon sign, sunrise and sunset */
  var RAD = Math.PI / 180;
  var BERLIN = { lat: 52.52, lon: 13.405 };
  function norm(d) { return ((d % 360) + 360) % 360; }
  function julian(date) { return date.getTime() / 86400000 + 2440587.5; }

  // Sun's ecliptic longitude, low-precision formula (Astronomical Almanac), degrees.
  function sunLongitude(date) {
    var n = julian(date) - 2451545.0;
    var L = norm(280.460 + 0.9856474 * n);
    var g = norm(357.528 + 0.9856003 * n) * RAD;
    return norm(L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g));
  }

  // Moon's ecliptic longitude, main terms of the ELP series (Meeus, Astronomical Algorithms, ch. 47), degrees.
  var MOON_TERMS = [[6288774,0,0,1,0],[1274027,2,0,-1,0],[658314,2,0,0,0],[213618,0,0,2,0],[-185116,0,1,0,0],[-114332,0,0,0,2],[58793,2,0,-2,0],[57066,2,-1,-1,0],[53322,2,0,1,0],[45758,2,-1,0,0],[-40923,0,1,-1,0],[-34720,1,0,0,0],[-30383,0,1,1,0],[15327,2,0,0,-2],[-12528,0,0,1,2],[10980,0,0,1,-2],[10675,4,0,-1,0],[10034,0,0,3,0],[8548,4,0,-2,0],[-7888,2,1,-1,0],[-6766,2,1,0,0],[-5163,1,0,-1,0],[4987,1,1,0,0],[4036,2,-1,1,0],[3994,2,0,2,0],[3861,4,0,0,0],[3665,2,0,-3,0],[-2689,0,1,-2,0],[-2602,2,0,-1,2],[2390,2,-1,-2,0],[-2348,1,0,1,0],[2236,2,-2,0,0],[-2120,0,1,2,0],[-2069,0,2,0,0],[2048,2,-2,-1,0],[-1773,2,0,1,-2],[-1595,2,0,0,2],[1215,4,-1,-1,0],[-1110,0,0,2,2],[-892,3,0,-1,0],[-810,2,1,1,0],[759,4,-1,-2,0],[-713,0,2,-1,0],[-700,2,2,-1,0],[691,2,1,-2,0],[596,2,-1,0,-2],[549,4,0,1,0],[537,0,0,4,0],[520,4,-1,0,0],[-487,1,0,-2,0],[-399,2,1,0,-2],[-381,0,0,2,-2],[351,1,1,1,0],[-340,3,0,-2,0],[330,4,0,-3,0],[327,2,-1,2,0],[-323,0,2,1,0],[299,1,1,-1,0],[294,2,0,3,0]];
  function moonLongitude(date) {
    var T = (julian(date) - 2451545.0) / 36525;
    var Lp = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T;
    var D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T * T;
    var M = 357.5291092 + 35999.0502909 * T - 0.0001536 * T * T;
    var Mp = 134.9633964 + 477198.8675055 * T + 0.0087414 * T * T;
    var F = 93.2720950 + 483202.0175233 * T - 0.0036539 * T * T;
    var s = 0;
    for (var i = 0; i < MOON_TERMS.length; i++) {
      var t = MOON_TERMS[i];
      s += t[0] * Math.sin((t[1] * D + t[2] * M + t[3] * Mp + t[4] * F) * RAD);
    }
    return norm(Lp + s / 1e6);
  }

  var SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];

  function moonPhase(date) {
    var elong = norm(moonLongitude(date) - sunLongitude(date)); // 0 new, 180 full
    var table = [[22.5, 'New moon', '🌑'], [67.5, 'Waxing crescent', '🌒'], [112.5, 'First quarter', '🌓'], [157.5, 'Waxing gibbous', '🌔'],
      [202.5, 'Full moon', '🌕'], [247.5, 'Waning gibbous', '🌖'], [292.5, 'Last quarter', '🌗'], [337.5, 'Waning crescent', '🌘'], [360.01, 'New moon', '🌑']];
    var p = table.filter(function (row) { return elong < row[0]; })[0];
    var ml = moonLongitude(date);
    return {
      elongation: elong,
      illumination: (1 - Math.cos(elong * RAD)) / 2,
      name: p[1],
      emoji: p[2],
      moonSign: SIGNS[Math.floor(ml / 30)],
    };
  }

  function berlinDay(date) {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' })
      .format(date).split('-').map(Number);
  }

  // Sunrise / sunset with the NOAA sunrise equation. Returns UTC Dates (null if the sun never rises or sets).
  function sunTimes(date, lat, lon) {
    var zenith = 90.833;
    var ymd = berlinDay(date), y = ymd[0], m = ymd[1], d = ymd[2];
    var N = Math.floor(275 * m / 9) - Math.floor((m + 9) / 12) * (1 + Math.floor((y - 4 * Math.floor(y / 4) + 2) / 3)) + d - 30;
    function calc(rising) {
      var lngHour = lon / 15;
      var t = N + ((rising ? 6 : 18) - lngHour) / 24;
      var M = 0.9856 * t - 3.289;
      var L = norm(M + 1.916 * Math.sin(M * RAD) + 0.020 * Math.sin(2 * M * RAD) + 282.634);
      var RA = norm(Math.atan(0.91764 * Math.tan(L * RAD)) / RAD);
      RA = (RA + (Math.floor(L / 90) * 90 - Math.floor(RA / 90) * 90)) / 15;
      var sinDec = 0.39782 * Math.sin(L * RAD);
      var cosDec = Math.cos(Math.asin(sinDec));
      var cosH = (Math.cos(zenith * RAD) - sinDec * Math.sin(lat * RAD)) / (cosDec * Math.cos(lat * RAD));
      if (cosH > 1 || cosH < -1) return null;
      var H = (rising ? 360 - Math.acos(cosH) / RAD : Math.acos(cosH) / RAD) / 15;
      var T = H + RA - 0.06571 * t - 6.622;
      var UT = (((T - lngHour) % 24) + 24) % 24;
      return new Date(Date.UTC(y, m - 1, d) + UT * 3600000);
    }
    return { sunrise: calc(true), sunset: calc(false) };
  }

  function berlinTime(d) {
    return new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit' }).format(d);
  }

  function duration(ms) {
    var mins = Math.round(Math.abs(ms) / 60000);
    var h = Math.floor(mins / 60), mm = mins % 60;
    return (h ? h + ' h ' : '') + mm + ' min';
  }

  function sunState(now) {
    var t = sunTimes(now, BERLIN.lat, BERLIN.lon);
    var HOUR = 3600000;
    var sunrise = t.sunrise, sunset = t.sunset;
    var state, label, emoji;
    if (now < sunrise) {
      state = 'before sunrise'; emoji = '🌌';
      label = 'Before sunrise · sunrise in ' + duration(sunrise - now) + ' (' + berlinTime(sunrise) + ')';
    } else if (now < sunrise.getTime() + HOUR) {
      state = 'morning golden hour'; emoji = '🌅';
      label = 'Morning golden hour · sunrise was at ' + berlinTime(sunrise);
    } else if (now < sunset.getTime() - HOUR) {
      state = 'daytime'; emoji = '☀️';
      label = 'Daytime · sunset at ' + berlinTime(sunset);
    } else if (now <= sunset) {
      state = 'evening golden hour'; emoji = '🌇';
      label = 'Evening golden hour · sunset at ' + berlinTime(sunset);
    } else {
      state = 'after sunset'; emoji = '🌙';
      label = 'After sunset · sun set ' + duration(now - sunset) + ' ago (' + berlinTime(sunset) + ')';
    }
    return { state: state, label: label, emoji: emoji, sunrise: sunrise, sunset: sunset };
  }

  function skyNow() {
    var now = new Date();
    return { moon: moonPhase(now), sun: sunState(now) };
  }

  function renderSky() {
    var sky = skyNow();
    var set = function (id, text) { var el = document.getElementById(id); if (el) el.textContent = text; };
    set('sky-moon-emoji', sky.moon.emoji);
    set('sky-moon-name', sky.moon.name);
    set('sky-moon-detail', Math.round(sky.moon.illumination * 100) + '% lit · moon in ' + sky.moon.moonSign);
    set('sky-sun-emoji', sky.sun.emoji);
    set('sky-sun-label', sky.sun.label);
    set('sky-times', 'Sunrise ' + berlinTime(sky.sun.sunrise) + ' · sunset ' + berlinTime(sky.sun.sunset) + ' (Berlin time)');
  }

  /* ---------------------------------------------------------------- What should we avoid? */
  var avoidBoxes = Array.prototype.slice.call(document.querySelectorAll('[data-avoid]'));
  var allergyBoxes = Array.prototype.slice.call(document.querySelectorAll('[data-allergy]'));
  var shortcutBoxes = Array.prototype.slice.call(document.querySelectorAll('[data-shortcut]'));
  var noneBox = document.getElementById('avoid-none');
  var touched = false;

  var VEGETARIAN = ['meat', 'pork', 'beef', 'fish & seafood'];
  var VEGAN = VEGETARIAN.concat(['dairy', 'eggs']);

  function box(value) { return avoidBoxes.filter(function (b) { return b.getAttribute('data-avoid') === value; })[0]; }
  function checkedValues(list, attr) {
    return list.filter(function (b) { return b.checked; }).map(function (b) { return b.getAttribute(attr); });
  }
  function allChecked(values) { return values.every(function (v) { var b = box(v); return b && b.checked; }); }

  function syncShortcuts() {
    shortcutBoxes.forEach(function (s) {
      var kind = s.getAttribute('data-shortcut');
      s.checked = allChecked(kind === 'vegan' ? VEGAN : VEGETARIAN);
    });
  }

  function exclusions() {
    return {
      avoid: checkedValues(avoidBoxes, 'data-avoid'),
      allergies: checkedValues(allergyBoxes, 'data-allergy'),
      none: Boolean(noneBox && noneBox.checked),
      touched: touched,
    };
  }

  function updateSummary() {
    var ex = exclusions();
    var el = document.getElementById('avoid-summary');
    var card = document.querySelector('.avoid-card');
    if (!el) return ex;
    var parts = [];
    if (ex.avoid.length) parts.push("doesn't eat: " + ex.avoid.join(', '));
    if (ex.allergies.length) parts.push('allergies: ' + ex.allergies.join(', '));
    if (parts.length) el.textContent = 'Noted, ' + parts.join(' · ') + '.';
    else if (ex.none) el.textContent = 'Noted: nothing to avoid and no allergies.';
    else el.textContent = 'Nothing selected yet. Tick what you don\'t eat, or "Nothing to avoid".';
    if (card) card.classList.toggle('done', parts.length > 0 || ex.none);
    return ex;
  }

  function clearAll() {
    avoidBoxes.concat(allergyBoxes, shortcutBoxes).forEach(function (b) { b.checked = false; });
    if (noneBox) noneBox.checked = false;
  }

  avoidBoxes.forEach(function (b) {
    b.addEventListener('change', function () {
      touched = true;
      if (b.checked && noneBox) noneBox.checked = false;
      syncShortcuts();
      updateSummary();
    });
  });
  allergyBoxes.forEach(function (b) {
    b.addEventListener('change', function () {
      touched = true;
      if (b.checked && noneBox) noneBox.checked = false;
      updateSummary();
    });
  });
  shortcutBoxes.forEach(function (s) {
    s.addEventListener('change', function () {
      touched = true;
      var values = s.getAttribute('data-shortcut') === 'vegan' ? VEGAN : VEGETARIAN;
      var vegan = s.getAttribute('data-shortcut') === 'vegan';
      if (s.checked) {
        values.forEach(function (v) { var b = box(v); if (b) b.checked = true; });
      } else if (vegan) {
        // Leaving vegan keeps the vegetarian choices, drops dairy and eggs.
        ['dairy', 'eggs'].forEach(function (v) { var b = box(v); if (b) b.checked = false; });
      } else {
        VEGETARIAN.forEach(function (v) { var b = box(v); if (b) b.checked = false; });
      }
      if (s.checked && noneBox) noneBox.checked = false;
      syncShortcuts();
      updateSummary();
    });
  });
  if (noneBox) noneBox.addEventListener('change', function () {
    touched = true;
    if (noneBox.checked) {
      avoidBoxes.concat(allergyBoxes).forEach(function (b) { b.checked = false; });
      noneBox.checked = true;
    }
    syncShortcuts();
    updateSummary();
  });
  var clearBtn = document.getElementById('avoid-clear');
  if (clearBtn) clearBtn.addEventListener('click', function () { clearAll(); touched = false; syncShortcuts(); updateSummary(); });

  function setVegan() {
    VEGAN.forEach(function (v) { var b = box(v); if (b) b.checked = true; });
    if (noneBox) noneBox.checked = false;
    touched = true;
    syncShortcuts();
    updateSummary();
  }

  function exclusionSentence() {
    var ex = exclusions();
    var bits = [];
    if (ex.avoid.length) bits.push("I don't eat: " + ex.avoid.join(', ') + '.');
    if (ex.allergies.length) bits.push('My allergies: ' + ex.allergies.join(', ') + '.');
    if (bits.length) return bits.join(' ') + ' Please only recommend items that are safe for me.';
    if (ex.none) return 'I have nothing to avoid and no allergies.';
    return "I haven't chosen what to avoid or any allergies yet.";
  }

  /* ---------------------------------------------------------------- Putting a question into the AI Connect chat */
  var chat = document.getElementById('aic');
  var statusEl = document.getElementById('status');

  function setStatus(text, isError) {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.classList.toggle('error', Boolean(isError));
    clearTimeout(setStatus.timer);
    setStatus.timer = setTimeout(function () { statusEl.textContent = ''; }, 8000);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    }
    return legacyCopy(text);
  }
  function legacyCopy(text) {
    return new Promise(function (resolve, reject) {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(area);
      ok ? resolve() : reject(new Error('copy failed'));
    });
  }

  // The chat draws its question box inside an open shadow root; it is a textarea.aic-field-input.
  function findQuestionBox(root) {
    if (!root) return null;
    var direct = root.querySelector('textarea.aic-field-input, textarea[name="question"]');
    if (direct) return direct;
    var all = root.querySelectorAll('*');
    for (var i = 0; i < all.length; i++) {
      if (all[i].shadowRoot) {
        var found = findQuestionBox(all[i].shadowRoot);
        if (found) return found;
      }
    }
    return null;
  }
  function fillTextarea(textarea, text) {
    var setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
    setter.call(textarea, text);
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
  }
  function waitForQuestionBox(tries) {
    return new Promise(function (resolve) {
      (function check() {
        var b = chat && findQuestionBox(chat.shadowRoot);
        if (b || tries-- <= 0) return resolve(b);
        setTimeout(check, 150);
      })();
    });
  }

  function putInChat(question) {
    var text = question + '\n\n' + exclusionSentence();
    var ex = exclusions();
    var remind = (!ex.avoid.length && !ex.allergies.length && !ex.none)
      ? ' Tip: tick what you don\'t eat and any allergies in step 1 first.' : '';
    var defined = window.customElements && customElements.get('aiconnect-chat');
    var chatSection = document.getElementById('chat');
    if (!chat || !defined) {
      copyText(text);
      setStatus('The AI chat did not load. The question was copied instead.' + remind, true);
      return;
    }
    waitForQuestionBox(25).then(function (b) {
      if (chatSection && window.innerWidth < 900) chatSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (!b) {
        return copyText(text).then(
          function () { setStatus('Could not fill the chat automatically. The question is copied, paste it into the chat.' + remind); },
          function () { setStatus('Could not fill the chat. Please type your question into the chat.' + remind, true); }
        );
      }
      fillTextarea(b, text);
      setTimeout(function () {
        if (b.value === text) {
          b.focus({ preventScroll: true });
          setStatus('Question put in the chat. Edit it if you like, connect your AI if asked, then press Send.' + remind);
        } else {
          copyText(text);
          setStatus('Could not fill the chat automatically. The question is copied, paste it into the chat.' + remind, true);
        }
      }, 50);
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-mood]'), function (btn) {
    btn.addEventListener('click', function () {
      if (btn.hasAttribute('data-sets-vegan')) setVegan();
      putInChat(btn.getAttribute('data-mood'));
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll('[data-sign]'), function (btn) {
    btn.addEventListener('click', function () {
      var sign = btn.getAttribute('data-sign');
      Array.prototype.forEach.call(document.querySelectorAll('[data-sign]'), function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      putInChat("I'm a " + sign + ', what should I order tonight?');
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll('[data-sky]'), function (btn) {
    btn.addEventListener('click', function () {
      var sky = skyNow();
      putInChat("Tonight's sky over Berlin: the moon is " + sky.moon.name.toLowerCase() + ' (' + Math.round(sky.moon.illumination * 100) +
        '% lit), in ' + sky.moon.moonSign + '. The sun: ' + sky.sun.state + '. What should I order based on tonight\'s sky?');
    });
  });

  renderMenu();
  renderSky();
  setInterval(renderSky, 60000);
  updateSummary();

  // Exposed for testing the sky calculations.
  window.MalaKuchniaSky = { moonPhase: moonPhase, sunTimes: sunTimes, sunState: sunState };
})();
