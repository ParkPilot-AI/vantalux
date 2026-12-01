/* ==========================================================================
   VANTA & LUX — interactions
   ========================================================================== */
(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.documentElement.classList.remove('no-js');
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  /* ---------------------------------------------------------------------
     Navigation: scrolled state, mobile menu, active section
     --------------------------------------------------------------------- */
  const header = $('.site-header');
  const toggle = $('.nav__toggle');
  const menu = $('#nav-menu');

  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('is-open', open);
    document.body.classList.toggle('is-locked', open);
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  $$('a, button', menu).forEach(el => el.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('is-open')) setMenu(false); });

  const navLinks = $$('.nav__links a');
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  navLinks.forEach(a => { const s = $(a.getAttribute('href')); if (s) sectionObserver.observe(s); });

  /* ---------------------------------------------------------------------
     Reveal on scroll (staggered within groups)
     --------------------------------------------------------------------- */
  const reveals = $$('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(el => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const siblings = $$('.reveal', el.parentElement).filter(s => s.parentElement === el.parentElement);
        const index = Math.max(0, siblings.indexOf(el));
        el.style.transitionDelay = `${Math.min(index * 90, 450)}ms`;
        el.classList.add('is-visible');
        obs.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(el => revealObserver.observe(el));
  }

  /* ---------------------------------------------------------------------
     Showcase hotspots (x/y are % of the photograph)
     --------------------------------------------------------------------- */
  const HOTSPOTS = [
    { x: 38, y: 11, title: 'Coffered Starlight Ceiling',
      body: 'Fibre-optic starfield set into acoustically absorptive panels, framed by tiered coffers with concealed warm-white cove lighting that fades to zero on the opening frame.',
      spec: '2,400 FIBRES · 2700K COVE · DMX DIMMING' },
    { x: 88, y: 8, title: 'Laser Projection',
      body: 'Native 4K laser projector housed in a ventilated, acoustically sealed hush box so the fan noise never reaches the seats. Dynamic tone mapping is calibrated to this screen.',
      spec: '4K NATIVE · 5,000 LM · HUSH BOX < NC-15' },
    { x: 30, y: 43, title: 'Acoustically Transparent Screen',
      body: 'A micro-perforated 2.39:1 screen with the left, centre and right speakers and front subwoofers behind it, so sound comes from the picture itself.',
      spec: '150" · 2.39:1 · GAIN 1.0 · MICRO-PERF' },
    { x: 66, y: 39, title: 'Fabric Acoustic Architecture',
      body: 'Tensioned-fabric panels of mixed depth hide surround speakers, broadband absorbers and diffusers. Every panel is placed from the RT60 model, and none is decorative.',
      spec: 'RT60 0.25 s · NRC 0.95 · HIDDEN SURROUNDS' },
    { x: 47, y: 72, title: 'Tiered Seating Geometry',
      body: 'The riser height is calculated so every row has a clear eye line over the row in front. Recliners are spaced for knee clearance at full recline.',
      spec: 'RISER 450 mm · 36° VIEWING ANGLE' },
    { x: 65, y: 90, title: 'In-Seat Control',
      body: 'Each lounge position has a discreet touch panel running the Crestron scenes: lights, volume and service call. Cupholders are lit in brushed bronze.',
      spec: 'CRESTRON · PER-SEAT SCENES' },
    { x: 13, y: 84, title: 'Concealed Step Lighting',
      body: 'LED channels set into walnut nosings keep the aisle and riser steps safely lit without putting a single stray lumen on the screen.',
      spec: '< 1 LUX AT SCREEN · WALNUT NOSINGS' }
  ];

  const hsWrap = $('[data-hotspots]');
  if (hsWrap) {
    const pad = n => String(n).padStart(2, '0');
    const hsEls = HOTSPOTS.map((h, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'hotspot';
      b.style.left = h.x + '%';
      b.style.top = h.y + '%';
      b.setAttribute('aria-label', `${i + 1}: ${h.title}`);
      b.setAttribute('aria-pressed', 'false');
      b.innerHTML = `<span aria-hidden="true">${i + 1}</span>`;
      b.addEventListener('click', () => showHotspot(i));
      hsWrap.appendChild(b);
      return b;
    });
    const panelEl = $('.showcase__panel');
    let hsIndex = 0;
    function showHotspot(i) {
      hsIndex = (i + HOTSPOTS.length) % HOTSPOTS.length;
      const h = HOTSPOTS[hsIndex];
      hsEls.forEach((el, j) => el.setAttribute('aria-pressed', String(j === hsIndex)));
      $('[data-hs-num]').textContent = `${pad(hsIndex + 1)} / ${pad(HOTSPOTS.length)}`;
      $('[data-hs-title]').textContent = h.title;
      $('[data-hs-body]').textContent = h.body;
      $('[data-hs-spec]').textContent = h.spec;
      animateSwap(panelEl);
      // On phones the photo pans: bring the selected marker to the centre.
      const stage = $('[data-hs-stage]');
      if (stage.scrollWidth > stage.clientWidth + 1) {
        const left = (h.x / 100) * stage.scrollWidth - stage.clientWidth / 2;
        stage.scrollTo({ left: Math.max(0, left), behavior: reduceMotion || !hsReady ? 'auto' : 'smooth' });
      }
    }
    let hsReady = false;
    $('[data-hs-prev]').addEventListener('click', () => showHotspot(hsIndex - 1));
    $('[data-hs-next]').addEventListener('click', () => showHotspot(hsIndex + 1));
    showHotspot(0);
    hsReady = true;
  }

  /* ---------------------------------------------------------------------
     Tier configurator
     --------------------------------------------------------------------- */
  const TIERS = [
    {
      label: 'TIER I',
      name: 'The Screening Room',
      desc: 'A dedicated media lounge for the discerning household — architecturally integrated, acoustically treated, and calibrated to reference standards without the full structural commitment of an isolated theatre.',
      ratio: '16:9', ar: 1.78, screenWidth: 62,
      audio: '7.2.4', seats: '4–6', lumens: '3,000 lm',
      rows: [4, 3],
      specs: [
        '4K HDR laser projection',
        '7.2.4 Dolby Atmos immersive audio',
        'Acoustic wall treatments & bass traps',
        'Automated lighting scenes',
        'Fixed-frame 16:9 acoustic screen, 120"',
        'Single-zone room correction (Dirac Live)'
      ],
      room: [
        ['Min. footprint', '4.5 × 3.8 m'],
        ['Min. ceiling', '2.4 m'],
        ['Isolation', 'Treatment only'],
        ['Seating', '1–2 rows'],
        ['Rack space', '1 × 24U']
      ],
      invest: '£95,000 – £160,000',
      timeline: 'LEAD TIME · 10–14 WEEKS',
      formValue: 'Tier I — The Screening Room'
    },
    {
      label: 'TIER II',
      name: 'The Reference Theatre',
      desc: 'Our signature commission. A fully isolated room-within-a-room, engineered to cinema-reference noise floors and tuned seat by seat — the definitive private theatre for serious film lovers.',
      ratio: '2.39:1', ar: 2.39, screenWidth: 78,
      audio: '9.4.6', seats: '6–10', lumens: '5,000 lm',
      rows: [5, 4, 3],
      specs: [
        'Full acoustic isolation, room-within-a-room',
        '2.39:1 acoustically transparent screen, 150"',
        '9.4.6 Dolby Atmos / DTS:X Pro',
        'Custom tiered seating on riser',
        'Dual-subwoofer array + infrasonic extension',
        '4K native laser, dynamic HDR tone mapping'
      ],
      room: [
        ['Min. footprint', '6.5 × 4.5 m'],
        ['Min. ceiling', '2.7 m'],
        ['Isolation', 'STC 60+ · NC-20'],
        ['Seating', '2–3 tiered rows'],
        ['Rack space', '2 × 42U, ventilated']
      ],
      invest: '£220,000 – £420,000',
      timeline: 'LEAD TIME · 16–22 WEEKS',
      formValue: 'Tier II — The Reference Theatre'
    },
    {
      label: 'TIER III',
      name: 'The Private IMAX Pavilion',
      desc: 'A flagship architectural commission built to commercial exhibition standards. Dual-laser projection, mastering-grade calibration and bespoke ceiling architecture — an auditorium that rivals the finest premiere houses.',
      ratio: '2.39:1 · IMAX', ar: 1.9, screenWidth: 90,
      audio: '11.6.8', seats: '10–20', lumens: '2 × 12,000 lm',
      rows: [7, 6, 6, 5],
      specs: [
        'Commercial-grade dual-laser projection',
        'DCI mastering-grade audio calibration (Trinnov)',
        'Bespoke starlight / coffered ceiling architecture',
        'Full Lutron & Crestron ecosystem',
        'Motorised multi-format anamorphic masking',
        'Dedicated plant room & HVAC baffling'
      ],
      room: [
        ['Min. footprint', '9.0 × 6.0 m'],
        ['Min. ceiling', '3.4 m'],
        ['Isolation', 'STC 65+ · NC-15'],
        ['Seating', '3–4 tiered rows + bar'],
        ['Rack space', 'Dedicated plant room']
      ],
      invest: 'From £650,000',
      timeline: 'LEAD TIME · 26–40 WEEKS',
      formValue: 'Tier III — The Private IMAX Pavilion'
    }
  ];

  const tabs = $$('.config__tab');
  const panel = $('#tier-panel');
  const indicator = $('.config__indicator');
  const field = name => $(`[data-field="${name}"]`, panel);
  let currentTier = 0;

  const renderSeats = (rows) => {
    const wrap = field('rows-visual');
    wrap.innerHTML = '';
    let delay = 0;
    rows.forEach((count, r) => {
      const row = document.createElement('div');
      row.className = 'frame__row';
      for (let i = 0; i < count; i++) {
        const seat = document.createElement('span');
        const mid = (count - 1) / 2;
        const isPrime = r === Math.floor((rows.length - 1) / 2) && Math.abs(i - mid) < 1;
        seat.className = 'frame__seat' + (isPrime ? ' frame__seat--prime' : '');
        seat.style.animationDelay = `${delay}ms`;
        delay += 25;
        row.appendChild(seat);
      }
      wrap.appendChild(row);
    });
  };

  function animateSwap(el) {
    el.removeAttribute('data-animate');
    void el.offsetWidth; // restart animation
    el.setAttribute('data-animate', '');
  }

  const renderTier = (index, focus = false) => {
    const t = TIERS[index];
    currentTier = index;

    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && focus) tab.focus();
    });
    panel.setAttribute('aria-labelledby', tabs[index].id);
    indicator.style.transform = `translateX(${index * 100}%)`;

    field('label').textContent = t.label;
    field('name').textContent = t.name;
    field('desc').textContent = t.desc;
    field('ratio').textContent = t.ratio;
    field('audio').textContent = t.audio;
    field('seats').textContent = t.seats;
    field('lumens').textContent = t.lumens;
    field('invest').textContent = t.invest;
    field('timeline').textContent = t.timeline;

    field('specs').innerHTML = t.specs.map(s => `<li>${s}</li>`).join('');
    field('room').innerHTML = t.room.map(([k, v]) => `<li><span class="k">${k}</span><span class="v">${v}</span></li>`).join('');

    const screen = $('.frame__screen', panel);
    screen.style.setProperty('--ar', t.ar);
    screen.style.setProperty('--sw', `${t.screenWidth}%`);
    renderSeats(t.rows);

    ['.config__detail', '.config__metrics'].forEach(sel => animateSwap($(sel, panel)));
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => renderTier(i));
    tab.addEventListener('keydown', e => {
      let next = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % tabs.length;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') next = 0;
      if (e.key === 'End') next = tabs.length - 1;
      if (next !== null) { e.preventDefault(); renderTier(next, true); }
    });
  });
  renderTier(0);

  /* ---------------------------------------------------------------------
     Process timeline progress
     --------------------------------------------------------------------- */
  const timeline = $('.timeline');
  const steps = $$('.timeline__step');
  const updateTimeline = () => {
    const rect = timeline.getBoundingClientRect();
    const vh = window.innerHeight;
    const start = vh * 0.8;
    const progress = Math.min(1, Math.max(0, (start - rect.top) / (rect.height + vh * 0.25)));
    timeline.style.setProperty('--progress', progress.toFixed(3));
    steps.forEach((step, i) => step.classList.toggle('is-lit', progress >= i / steps.length + 0.02));
  };
  if (reduceMotion) {
    timeline.style.setProperty('--progress', 1);
    steps.forEach(s => s.classList.add('is-lit'));
  } else {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { updateTimeline(); ticking = false; });
    }, { passive: true });
    window.addEventListener('resize', updateTimeline);
    updateTimeline();
  }

  /* ---------------------------------------------------------------------
     Spec counters
     --------------------------------------------------------------------- */
  const counters = $$('[data-count]');
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const countObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number(el.dataset.count);
        const prefix = el.dataset.prefix || '';
        const t0 = performance.now();
        const dur = 1400;
        const tick = now => {
          const p = Math.min(1, (now - t0) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = prefix + Math.round(target * eased);
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        obs.unobserve(el);
      });
    }, { threshold: 0.6 });
    counters.forEach(c => countObserver.observe(c));
  }

  /* ---------------------------------------------------------------------
     Inquiry modal + multi-step form
     --------------------------------------------------------------------- */
  const modal = $('#inquiry');
  const dialog = $('.modal__dialog', modal);
  const form = $('#inquiry-form');
  const confirmView = $('.confirm', modal);
  const stepEls = $$('.inquiry__step', form);
  const btnPrev = $('[data-prev]', form);
  const btnNext = $('[data-next]', form);
  const btnSubmit = $('[data-submit]', form);
  const progressBar = $('.progress__bar', form);
  const stepNum = $('[data-step-num]', form);
  let step = 1;
  let lastFocus = null;

  const focusables = () => $$('a[href], button:not([disabled]):not([hidden]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])', dialog)
    .filter(el => el.offsetParent !== null);

  const goToStep = (n) => {
    step = n;
    stepEls.forEach(el => el.classList.toggle('is-active', Number(el.dataset.step) === n));
    btnPrev.hidden = n === 1;
    btnNext.hidden = n === stepEls.length;
    btnSubmit.hidden = n !== stepEls.length;
    progressBar.style.width = `${(n / stepEls.length) * 100}%`;
    stepNum.textContent = n;
    const first = $('input:not([type="radio"]), select, input[type="radio"]', stepEls[n - 1]);
    if (first && modal.dataset.open === 'true') setTimeout(() => first.focus({ preventScroll: true }), 50);
  };

  const resetForm = () => {
    form.reset();
    $$('.is-invalid', form).forEach(el => el.classList.remove('is-invalid'));
    $$('.field__error', form).forEach(el => { el.textContent = ''; });
    form.hidden = false;
    confirmView.hidden = true;
    btnSubmit.classList.remove('is-loading');
    updateDims();
    goToStep(1);
  };

  const openModal = (presetTier) => {
    lastFocus = document.activeElement;
    resetForm();
    if (presetTier) {
      const radio = $(`input[name="tier"][value="${presetTier}"]`, form);
      if (radio) radio.checked = true;
    }
    modal.hidden = false;
    modal.dataset.open = 'true';
    modal.classList.remove('is-closing');
    document.body.classList.add('is-locked');
    setTimeout(() => { const f = $('#f-name'); (f || dialog).focus(); }, 60);
  };

  const closeModal = () => {
    if (modal.hidden) return;
    modal.dataset.open = 'false';
    modal.classList.add('is-closing');
    const done = () => {
      modal.hidden = true;
      modal.classList.remove('is-closing');
      document.body.classList.remove('is-locked');
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    };
    reduceMotion ? done() : setTimeout(done, 200);
  };

  $$('[data-open-inquiry]').forEach(btn => btn.addEventListener('click', () => {
    const preset = btn.hasAttribute('data-tier-cta') ? TIERS[currentTier].formValue : null;
    openModal(preset);
  }));
  $$('[data-close-inquiry]', modal).forEach(el => el.addEventListener('click', closeModal));

  modal.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
    if (e.key !== 'Tab') return;
    const f = focusables();
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  // Live dimension readout
  const dimInputs = ['length', 'width', 'height'].map(n => form.querySelector(`input[name="${n}"]`));
  const readout = $('[data-dims-readout]', form);
  function updateDims() {
    const [l, w, h] = dimInputs.map(i => parseFloat(i.value));
    if (l > 0 && w > 0) {
      const area = (l * w).toFixed(1);
      const vol = h > 0 ? (l * w * h).toFixed(1) : '—';
      let hint = '';
      if (l >= 9 && w >= 6 && h >= 3.4) hint = ' · SUITS TIER III';
      else if (l >= 6.5 && w >= 4.5 && h >= 2.7) hint = ' · SUITS TIER II';
      else if (l >= 4.5 && w >= 3.8) hint = ' · SUITS TIER I';
      readout.innerHTML = `<b>${area}</b> m² · <b>${vol}</b> m³${hint ? `<b>${hint}</b>` : ''}`;
    } else {
      readout.textContent = '— m² · — m³';
    }
  }
  dimInputs.forEach(i => i.addEventListener('input', updateDims));

  // Validation
  const setError = (input, errEl, msg) => {
    if (input) {
      [].concat(input).forEach(i => {
        i.classList.toggle('is-invalid', !!msg);
        if (msg) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid');
        if (errEl) i.setAttribute('aria-describedby', errEl.id);
      });
    }
    if (errEl) errEl.textContent = msg || '';
    return !msg;
  };

  const validators = {
    1: () => {
      const name = form.elements.name;
      const email = form.elements.email;
      const okName = setError(name, $('#f-name-err'), name.value.trim().length < 2 ? 'Please enter a name.' : '');
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim());
      const okEmail = setError(email, $('#f-email-err'), emailOk ? '' : 'Please enter a valid email address.');
      return okName && okEmail;
    },
    2: () => {
      const okType = setError(null, $('#ptype-err'), form.elements.projectType.value ? '' : 'Please select a project type.');
      const ranges = { length: [2, 40], width: [2, 40], height: [2, 10] };
      const bad = dimInputs.filter(i => {
        const v = parseFloat(i.value);
        const [min, max] = ranges[i.name];
        return !(v >= min && v <= max);
      });
      dimInputs.forEach(i => i.classList.toggle('is-invalid', bad.includes(i)));
      const okDims = setError(null, $('#dims-err'), bad.length ? 'Please enter approximate dimensions in metres (L & W 2–40 m, H 2–10 m).' : '');
      return okType && okDims;
    },
    3: () => {
      const okTier = setError(null, $('#tier-err'), form.elements.tier.value ? '' : 'Please choose a target tier.');
      const tl = form.elements.timeline;
      const okTl = setError(tl, $('#f-timeline-err'), tl.value ? '' : 'Please select a timeline.');
      return okTier && okTl;
    }
  };

  const focusFirstInvalid = () => {
    const el = $('.inquiry__step.is-active .is-invalid', form) || $('.inquiry__step.is-active input[type="radio"]', form);
    if (el) el.focus();
  };

  btnNext.addEventListener('click', () => {
    if (validators[step]()) goToStep(step + 1);
    else focusFirstInvalid();
  });
  btnPrev.addEventListener('click', () => goToStep(step - 1));

  // Enter key advances steps instead of submitting early
  form.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && step < stepEls.length) {
      e.preventDefault();
      btnNext.click();
    }
  });

  // Clear errors as the user corrects them
  form.addEventListener('input', e => {
    if (e.target.classList.contains('is-invalid')) e.target.classList.remove('is-invalid');
  });
  form.addEventListener('change', e => {
    if (e.target.type === 'radio') {
      const err = $('.field__error', e.target.closest('.field'));
      if (err) err.textContent = '';
    }
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!validators[3]()) { focusFirstInvalid(); return; }

    const data = Object.fromEntries(new FormData(form).entries());
    btnSubmit.classList.add('is-loading');
    btnSubmit.textContent = 'Submitting';

    // Front-end only: replace this timeout with a POST to your CRM / form endpoint.
    setTimeout(() => {
      const ref = 'VL-' + Date.now().toString(36).toUpperCase().slice(-6);
      $('[data-ref]', confirmView).textContent = `REF · ${ref}`;
      $('[data-confirm-name]', confirmView).textContent = data.name.trim().split(' ')[0];

      const fmt = n => Number(n).toFixed(1).replace(/\.0$/, '');
      const rows = [
        ['CLIENT', `${data.name} · ${data.role}`],
        ['PROJECT', data.projectType],
        ['ROOM', `${fmt(data.length)} × ${fmt(data.width)} × ${fmt(data.height)} m`],
        ['TIER', data.tier],
        ['TIMELINE', data.timeline]
      ];
      const summary = $('[data-confirm-summary]', confirmView);
      summary.innerHTML = '';
      rows.forEach(([k, v]) => {
        const div = document.createElement('div');
        const dt = document.createElement('dt'); dt.textContent = k;
        const dd = document.createElement('dd'); dd.textContent = v;
        div.append(dt, dd);
        summary.appendChild(div);
      });

      form.hidden = true;
      confirmView.hidden = false;
      btnSubmit.textContent = 'Submit Assessment';
      btnSubmit.classList.remove('is-loading');
      $('.btn', confirmView).focus();
    }, reduceMotion ? 0 : 900);
  });

  goToStep(1);
})();
