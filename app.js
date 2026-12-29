/* ============================================================
   Spanish for Nancy · El cuerpo humano
   Application logic: model interactions, zoom/pan, audio, quiz
   ============================================================ */
(function () {
  'use strict';

  const DATA = window.SPANISH_APP;
  if (!DATA || !DATA.parts) { console.error('data.js is missing'); return; }

  const PARTS = DATA.parts;
  const CATS = DATA.categories;
  const BY_ID = Object.fromEntries(PARTS.map(p => [p.id, p]));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const pad2 = n => String(n).padStart(2, '0');
  const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const ICON_SPEAKER = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/><path d="M15.6 9a4.2 4.2 0 0 1 0 6"/><path d="M18.3 6.4a8 8 0 0 1 0 11.2"/></svg>';
  const ICON_ARROW = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const ICON_REFRESH = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.3-5.4"/><path d="M4.5 4.8v3.6h3.6"/></svg>';
  const LETTERS = ['A', 'B', 'C', 'D'];

  const els = {
    svg: $('#body-svg'), stage: $('#stage'), tip: $('#map-tip'),
    zoomIn: $('#zoom-in'), zoomOut: $('#zoom-out'), zoomReset: $('#zoom-reset'), zoomLabel: $('#zoom-label'),
    captionNum: $('#caption-num'), captionEs: $('#caption-es'), captionEn: $('#caption-en'),
    captionText: $('#caption-text'), captionListen: $('#caption-listen'),
    detailImg: $('#detail-img'), detailCount: $('#detail-count'), detailCat: $('#detail-cat'),
    detailEn: $('#detail-en'), detailEs: $('#detail-es'), detailEsText: $('#detail-es-text'),
    detailRespell: $('#detail-respell'), btnListen: $('#btn-listen'), btnSlow: $('#btn-slow'),
    btnExample: $('#btn-example'), exampleEs: $('#example-es'), exampleEn: $('#example-en'), detailTip: $('#detail-tip'),
    prevBtn: $('#prev-part'), nextBtn: $('#next-part'), navPos: $('#nav-pos'),
    grid: $('#part-grid'), chips: $('#filter-chips'), searchInput: $('#search-input'), libraryCount: $('#library-count'),
    exploreView: $('#explore-view'), library: $('#library'), practiceView: $('#practice-view'),
    viewerCard: $('.viewer-card'), toast: $('#toast')
  };

  const state = {
    view: 'body',
    repro: 'female',
    currentId: 'head',
    mode: 'explore',
    filterCat: 'all',
    search: '',
    speakingKey: null,
    quiz: null
  };

  const inView = (p, v) => p.view === v || (Array.isArray(p.also) && p.also.includes(v));
  const catFor = (p, v) => (p.catByView && p.catByView[v]) || p.cat;
  const listFor = v => PARTS.filter(p => p.view === v || (Array.isArray(p.also) && p.also.includes(v)));
  const currentList = () => listFor(state.view);
  const currentPart = () => BY_ID[state.currentId];
  const currentIndex = () => currentList().findIndex(p => p.id === state.currentId);

  /* ============================================================
     VIEW / ZOOM / PAN
     ============================================================ */
  const BASE_W = 440, BASE_H = 880, MIN_ZOOM = 1, MAX_ZOOM = 5.2;
  const view = { cx: 220, cy: 440, zoom: 1 };
  let animFrame = null;
  let drag = null;
  let suppressClick = false;

  function clampView(v) {
    const zoom = clamp(v.zoom, MIN_ZOOM, MAX_ZOOM);
    const hw = BASE_W / (2 * zoom), hh = BASE_H / (2 * zoom);
    return {
      zoom,
      cx: clamp(v.cx, hw, BASE_W - hw),
      cy: clamp(v.cy, hh, BASE_H - hh)
    };
  }

  function applyView() {
    const w = BASE_W / view.zoom, h = BASE_H / view.zoom;
    els.svg.setAttribute('viewBox', `${(view.cx - w / 2).toFixed(3)} ${(view.cy - h / 2).toFixed(3)} ${w.toFixed(3)} ${h.toFixed(3)}`);
    els.zoomLabel.textContent = Math.round(view.zoom * 100) + '%';
    els.zoomIn.disabled = view.zoom >= MAX_ZOOM - 0.01;
    els.zoomOut.disabled = view.zoom <= MIN_ZOOM + 0.01;
  }

  function setView(v) {
    Object.assign(view, clampView(v));
    applyView();
  }

  function cancelAnim() {
    if (animFrame) { cancelAnimationFrame(animFrame); animFrame = null; }
  }

  function animateView(target, dur = 520) {
    cancelAnim();
    const t = clampView(target);
    if (reduced || dur <= 0) { setView(t); return; }
    const start = { ...view };
    const z0 = Math.log(start.zoom), z1 = Math.log(t.zoom);
    const t0 = performance.now();
    const ease = x => 1 - Math.pow(1 - x, 3);
    const tick = now => {
      const k = Math.min(1, (now - t0) / dur);
      const e = ease(k);
      setView({
        zoom: Math.exp(z0 + (z1 - z0) * e),
        cx: start.cx + (t.cx - start.cx) * e,
        cy: start.cy + (t.cy - start.cy) * e
      });
      if (k < 1) animFrame = requestAnimationFrame(tick);
      else animFrame = null;
    };
    animFrame = requestAnimationFrame(tick);
  }

  function resetView(immediate = false) {
    hideTip();
    if (immediate) { cancelAnim(); setView({ cx: 220, cy: 440, zoom: 1 }); }
    else animateView({ cx: 220, cy: 440, zoom: 1 }, 420);
  }

  function focusPart(part, dur = 520) {
    const zoom = (part.zoomByView && part.zoomByView[state.view]) || part.zoom || 3;
    const focus = (part.focusByView && part.focusByView[state.view]) || part.focus;
    animateView({ zoom: Math.min(zoom, MAX_ZOOM), cx: focus[0], cy: focus[1] }, dur);
  }

  function zoomBy(factor) {
    cancelAnim();
    hideTip();
    setView({ zoom: view.zoom * factor, cx: view.cx, cy: view.cy });
  }

  function pointerToSvg(clientX, clientY) {
    const rect = els.svg.getBoundingClientRect();
    const scale = Math.min(rect.width * view.zoom / BASE_W, rect.height * view.zoom / BASE_H);
    return {
      x: view.cx + (clientX - rect.left - rect.width / 2) / scale,
      y: view.cy + (clientY - rect.top - rect.height / 2) / scale,
      scale
    };
  }

  /* ============================================================
     AUDIO
     ============================================================ */
  const audio = new Audio();
  audio.preload = 'auto';
  let fallbackFor = null;
  let speakingTimer = null;

  function armSpeakingTimeout(key, ms) {
    clearTimeout(speakingTimer);
    speakingTimer = setTimeout(() => {
      if (state.speakingKey === key) setSpeakingKey(null);
    }, ms);
  }

  function applySpeakingUi() {
    const key = state.speakingKey;
    $$('[data-audio]').forEach(el => {
      el.classList.toggle('is-speaking', !!key && el.dataset.audio === key);
    });
  }

  function setSpeakingKey(key) {
    state.speakingKey = key;
    applySpeakingUi();
  }

  function stopAudio() {
    try { audio.pause(); audio.currentTime = 0; } catch (err) { /* noop */ }
    if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (err) { /* noop */ } }
    fallbackFor = null;
    clearTimeout(speakingTimer);
    speakingTimer = null;
    setSpeakingKey(null);
  }

  function playAudio(partId, kind = 'word') {
    const part = BY_ID[partId];
    if (!part) return;
    stopAudio();
    const key = partId + ':' + kind;
    const src = 'assets/audio/' + partId + '-' + kind + '.mp3';
    setSpeakingKey(key);
    armSpeakingTimeout(key, kind === 'example' ? 9000 : (kind === 'slow' ? 5500 : 4500));
    audio.src = src;
    let promise = null;
    try { promise = audio.play(); } catch (err) { fallbackSpeak(part, kind, key); return; }
    if (promise && typeof promise.catch === 'function') {
      promise.catch(() => { if (state.speakingKey === key) fallbackSpeak(part, kind, key); });
    }
  }

  function fallbackSpeak(part, kind, key) {
    if (state.speakingKey !== key || fallbackFor === key) return;
    fallbackFor = key;
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      setSpeakingKey(null);
      showToast('No se pudo reproducir el audio. Revisa que la carpeta assets/audio esté junto a index.html.');
      return;
    }
    const text = kind === 'example' ? part.example.es : part.es;
    const utter = new SpeechSynthesisUtterance(text);
    const spanish = window.speechSynthesis.getVoices().filter(v => /^es/i.test(v.lang));
    const voice = spanish.find(v => /es-CO/i.test(v.lang)) || spanish.find(v => /es-MX/i.test(v.lang)) || spanish.find(v => /es-US|es-419/i.test(v.lang)) || spanish.find(v => /es-ES/i.test(v.lang)) || spanish[0];
    if (voice) utter.voice = voice;
    utter.lang = voice ? voice.lang : 'es-CO';
    utter.rate = kind === 'slow' ? 0.62 : 0.9;
    utter.onend = utter.onerror = () => {
      if (state.speakingKey === key) setSpeakingKey(null);
      if (fallbackFor === key) fallbackFor = null;
    };
    try {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utter);
      armSpeakingTimeout(key, kind === 'example' ? 9000 : 5500);
    } catch (err) {
      setSpeakingKey(null);
      showToast('No se pudo reproducir el audio en este navegador.');
    }
  }

  audio.addEventListener('ended', () => { clearTimeout(speakingTimer); speakingTimer = null; setSpeakingKey(null); });
  audio.addEventListener('error', () => {
    const key = state.speakingKey;
    if (!key || !audio.getAttribute('src')) return;
    const [id, kind] = key.split(':');
    const part = BY_ID[id];
    if (part) fallbackSpeak(part, kind || 'word', key);
  });

  let toastTimer = null;
  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove('is-visible'), 3800);
  }

  /* ============================================================
     DETAIL / SELECTION
     ============================================================ */
  function updateSelectedZones() {
    els.svg.dataset.active = state.currentId || '';
    $$('#hotspots .zone, #organ-hotspots .zone, #repro-female-hotspots .zone, #repro-male-hotspots .zone, #circulation-hotspots .zone, #head-hotspots .zone, #nervous-hotspots .zone, #skeletal-hotspots .zone, #muscular-hotspots .zone').forEach(z => {
      z.classList.toggle('selected', z.dataset.part === state.currentId);
    });
  }

  function updateZoneTabindex() {
    $$('#hotspots .zone').forEach(z => { z.tabIndex = (state.view === 'body' && z.dataset.primary === 'true') ? 0 : -1; });
    $$('#organ-hotspots .zone').forEach(z => { z.tabIndex = (state.view === 'organs' && z.dataset.primary === 'true') ? 0 : -1; });
    $$('#repro-female-hotspots .zone').forEach(z => { z.tabIndex = (state.view === 'organs' && state.repro === 'female' && z.dataset.primary === 'true') ? 0 : -1; });
    $$('#repro-male-hotspots .zone').forEach(z => { z.tabIndex = (state.view === 'organs' && state.repro === 'male' && z.dataset.primary === 'true') ? 0 : -1; });
    $$('#circulation-hotspots .zone').forEach(z => { z.tabIndex = (state.view === 'circulation' && z.dataset.primary === 'true') ? 0 : -1; });
    $$('#head-hotspots .zone').forEach(z => { z.tabIndex = (state.view === 'head' && z.dataset.primary === 'true') ? 0 : -1; });
    $$('#nervous-hotspots .zone').forEach(z => { z.tabIndex = (state.view === 'nervous' && z.dataset.primary === 'true') ? 0 : -1; });
    $$('#skeletal-hotspots .zone').forEach(z => { z.tabIndex = (state.view === 'skeletal' && z.dataset.primary === 'true') ? 0 : -1; });
    $$('#muscular-hotspots .zone').forEach(z => { z.tabIndex = (state.view === 'muscular' && z.dataset.primary === 'true') ? 0 : -1; });
  }

  function applyRepro(sex) {
    if (sex !== 'female' && sex !== 'male') return;
    state.repro = sex;
    els.svg.dataset.repro = sex;
    $$('.repro-btn').forEach(btn => {
      const on = btn.dataset.repro === sex;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    updateZoneTabindex();
  }

  function setRepro(sex) {
    if (!sex || sex === state.repro) return;
    stopAudio();
    hideTip();
    applyRepro(sex);
    if (state.view !== 'organs') return;
    const cur = currentPart();
    let target = null;
    if (cur && cur.sex && cur.sex !== sex) {
      target = listFor('organs').find(p => p.sex === sex) || null;
    }
    if (target) state.currentId = target.id;
    updateSelectedZones();
    renderChips();
    renderGrid();
    renderDetail();
    if (target) focusPart(target, 520);
  }

  function restartArtAnimation() {
    els.detailImg.style.animation = 'none';
    void els.detailImg.offsetWidth;
    els.detailImg.style.animation = '';
  }

  function renderDetail() {
    const part = currentPart();
    if (!part) return;
    const list = currentList();
    const idx = Math.max(0, list.findIndex(p => p.id === part.id));
    const cat = CATS.find(c => c.id === catFor(part, state.view));
    const n = idx + 1;
    const total = list.length;
    const audioWord = part.id + ':word';

    els.detailImg.src = 'assets/parts/' + part.id + '.svg';
    els.detailImg.alt = part.es + ' — ' + part.en + ': anatomical illustration';
    restartArtAnimation();
    els.detailCount.textContent = pad2(n) + ' / ' + total;
    els.detailCat.textContent = cat ? cat.es : '';
    els.detailEn.textContent = part.en;
    els.detailEsText.textContent = part.es;
    els.detailEs.classList.toggle('is-long', part.es.length > 18 && part.es.length <= 25);
    els.detailEs.classList.toggle('is-xlong', part.es.length > 25);
    els.detailRespell.textContent = part.respell;
    els.exampleEs.textContent = part.example.es;
    els.exampleEn.textContent = part.example.en;
    els.detailTip.textContent = part.tip;

    els.detailEs.dataset.audio = audioWord;
    els.detailEs.setAttribute('aria-label', 'Escuchar «' + part.es + '»');
    els.btnListen.dataset.audio = audioWord;
    els.btnListen.setAttribute('aria-label', 'Escuchar «' + part.es + '»');
    els.btnSlow.dataset.audio = part.id + ':slow';
    els.btnSlow.setAttribute('aria-label', 'Escuchar «' + part.es + '» despacio');
    els.btnExample.dataset.audio = part.id + ':example';
    els.btnExample.setAttribute('aria-label', 'Escuchar el ejemplo: ' + part.example.es);

    els.captionNum.textContent = pad2(n);
    els.captionEs.textContent = part.es;
    els.captionEn.textContent = part.en;
    els.captionText.dataset.audio = audioWord;
    els.captionText.setAttribute('aria-label', 'Escuchar «' + part.es + '»');
    els.captionListen.dataset.audio = audioWord;
    els.captionListen.setAttribute('aria-label', 'Escuchar «' + part.es + '»');

    els.navPos.textContent = n + ' de ' + total;
    els.prevBtn.disabled = idx <= 0;
    els.nextBtn.disabled = idx >= total - 1;

    $$('.part-card', els.grid).forEach(card => {
      const on = card.dataset.id === part.id;
      card.classList.toggle('is-active', on);
      if (on) card.setAttribute('aria-current', 'true'); else card.removeAttribute('aria-current');
    });

    applySpeakingUi();
  }

  function selectPart(id, opts = {}) {
    const part = BY_ID[id];
    if (!part || !inView(part, state.view)) return;
    if (part.sex && part.sex !== state.repro) {
      applyRepro(part.sex);
      renderChips();
      renderGrid();
    }
    stopAudio();
    hideTip();
    state.currentId = id;
    updateSelectedZones();
    renderDetail();
    if (opts.zoom) focusPart(part, opts.dur || 520);
    if (opts.scrollToViewer) {
      const r = els.viewerCard.getBoundingClientRect();
      if (r.top < -40 || r.top > window.innerHeight * 0.55) {
        els.viewerCard.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      }
    }
  }

  function switchView(nextView) {
    if (nextView === state.view) return;
    stopAudio();
    hideTip();
    state.view = nextView;
    els.svg.dataset.view = nextView;
    els.stage.classList.toggle('view-organs', nextView === 'organs');
    els.stage.classList.toggle('view-circulation', nextView === 'circulation');
    $$('.seg-btn').forEach(btn => {
      const on = btn.dataset.view === nextView;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    state.filterCat = 'all';
    state.search = '';
    els.searchInput.value = '';
    updateZoneTabindex();
    renderChips();
    const FIRST = { body: 'head', organs: 'heart', circulation: 'heart', head: 'tongue', nervous: 'brain', skeletal: 'bones', muscular: 'muscles' };
    state.currentId = FIRST[nextView] || 'head';
    renderGrid();
    updateSelectedZones();
    renderDetail();
    resetView(false);
  }

  /* ============================================================
     TOOLTIP
     ============================================================ */
  function hideTip() {
    els.tip.classList.remove('is-visible');
    els.tip.setAttribute('aria-hidden', 'true');
  }

  function showTip(zone, clientX, clientY) {
    const part = BY_ID[zone.dataset.part];
    if (!part) return;
    const idx = currentList().findIndex(p => p.id === part.id);
    els.tip.innerHTML = '<strong>' + esc(part.es) + '</strong><span>' + esc(part.en) + (idx >= 0 ? ' · ' + pad2(idx + 1) : '') + '</span>';
    const r = els.stage.getBoundingClientRect();
    const x = clamp(clientX - r.left, 82, r.width - 82);
    const y = clamp(clientY - r.top - 6, 74, r.height - 10);
    els.tip.style.left = x + 'px';
    els.tip.style.top = y + 'px';
    els.tip.classList.add('is-visible');
    els.tip.setAttribute('aria-hidden', 'false');
  }

  function zoneIsActive(zone) {
    const group = zone.closest('#hotspots, #organ-hotspots, #repro-female-hotspots, #repro-male-hotspots, #circulation-hotspots, #head-hotspots, #nervous-hotspots, #skeletal-hotspots, #muscular-hotspots');
    if (!group) return false;
    if (group.id === 'hotspots') return state.view === 'body';
    if (group.id === 'organ-hotspots') return state.view === 'organs';
    if (group.id === 'repro-female-hotspots') return state.view === 'organs' && state.repro === 'female';
    if (group.id === 'repro-male-hotspots') return state.view === 'organs' && state.repro === 'male';
    if (group.id === 'circulation-hotspots') return state.view === 'circulation';
    if (group.id === 'head-hotspots') return state.view === 'head';
    if (group.id === 'nervous-hotspots') return state.view === 'nervous';
    if (group.id === 'skeletal-hotspots') return state.view === 'skeletal';
    if (group.id === 'muscular-hotspots') return state.view === 'muscular';
    return false;
  }

  /* ============================================================
     LIBRARY
     ============================================================ */
  function renderChips() {
    const list = listFor(state.view);
    const chips = [{ id: 'all', en: 'All', count: list.length }].concat(
      CATS.filter(c => list.some(p => catFor(p, state.view) === c.id)).map(c => ({ id: c.id, en: c.en, count: list.filter(p => catFor(p, state.view) === c.id).length }))
    );
    els.chips.innerHTML = chips.map(c => {
      const on = state.filterCat === c.id;
      return '<button type="button" class="chip' + (on ? ' is-active' : '') + '" data-cat="' + c.id + '" aria-pressed="' + on + '">' + esc(c.en) + '<small>' + c.count + '</small></button>';
    }).join('');
  }

  function cardHtml(p) {
    const active = p.id === state.currentId;
    return '<button type="button" class="part-card' + (active ? ' is-active' : '') + '" data-id="' + p.id + '" aria-label="' + esc(p.es) + ' — ' + esc(p.en) + '">' +
      '<span class="part-thumb"><img src="assets/parts/' + p.id + '.svg" alt="" loading="lazy" draggable="false"></span>' +
      '<span class="part-names"><span class="pc-es">' + esc(p.es) + '</span><span class="pc-en">' + esc(p.en) + '</span></span>' +
      '</button>';
  }

  function renderGrid() {
    const list = listFor(state.view);
    const q = norm(state.search.trim());
    let html = '';
    let total = 0;
    CATS.forEach(cat => {
      if (!list.some(p => catFor(p, state.view) === cat.id)) return;
      if (state.filterCat !== 'all' && state.filterCat !== cat.id) return;
      const items = list.filter(p => catFor(p, state.view) === cat.id && (!q || norm(p.en + ' ' + p.es + ' ' + p.tip + ' ' + p.example.es).includes(q)));
      if (!items.length) return;
      total += items.length;
      html += '<section class="cat-section" data-cat="' + cat.id + '">' +
        '<div class="cat-head"><h3 class="cat-title">' + esc(cat.es) + '</h3><span class="cat-en">' + esc(cat.en) + '</span><span class="cat-line"></span></div>' +
        '<div class="cards">' + items.map(cardHtml).join('') + '</div></section>';
    });
    if (!total) {
      html = '<div class="empty-search">No encontramos «' + esc(state.search.trim()) + '». Prueba con «knee», «rodilla» o «heart».</div>';
    }
    els.grid.innerHTML = html;
    els.libraryCount.textContent = total;
  }

  /* ============================================================
     PRACTICE / QUIZ
     ============================================================ */
  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = out[i]; out[i] = out[j]; out[j] = tmp;
    }
    return out;
  }

  function startQuiz() {
    stopAudio();
    const chosen = shuffle(PARTS).slice(0, 10);
    const questions = chosen.map(part => {
      const type = Math.random() < 0.5 ? 'en-es' : 'es-en';
      let pool = shuffle(PARTS.filter(p => p.id !== part.id && p.view === part.view));
      if (pool.length < 3) {
        // e.g. the two-part Circulación view: fill the remaining options from other views
        pool = pool.concat(shuffle(PARTS.filter(p => p.id !== part.id && p.view !== part.view)));
      }
      const distractors = pool.slice(0, 3).map(p => p.id);
      return {
        partId: part.id,
        type,
        correctId: part.id,
        optionIds: shuffle([part.id].concat(distractors))
      };
    });
    state.quiz = {
      questions,
      index: 0,
      score: 0,
      answers: new Array(questions.length).fill(null),
      answered: false,
      picked: null,
      finished: false
    };
    renderQuiz();
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }

  function renderQuiz() {
    const q = state.quiz;
    if (!q) { els.practiceView.innerHTML = ''; return; }
    if (q.finished) { renderQuizResult(); return; }
    const item = q.questions[q.index];
    const part = BY_ID[item.partId];
    const cat = CATS.find(c => c.id === part.cat);
    const enEs = item.type === 'en-es';

    const prompt = enEs
      ? '¿Cómo se dice <span class="q-word">«' + esc(part.en) + '»</span> en español?'
      : '¿Qué significa <span class="q-word">«' + esc(part.es) + '»</span> en inglés?';
    const hear = enEs ? '' :
      '<button type="button" class="quiz-hear" data-audio="' + part.id + ':word" aria-label="Escuchar ' + esc(part.es) + '">' +
      '<span class="hear-ic">' + ICON_SPEAKER + '</span><span>Escuchar</span></button>';

    const options = item.optionIds.map((id, i) => {
      const p = BY_ID[id];
      let cls = 'option';
      if (q.answered) {
        if (id === item.correctId) cls += ' is-correct';
        else if (id === q.picked) cls += ' is-wrong';
        else cls += ' is-dim';
      }
      return '<button type="button" class="' + cls + '" data-opt="' + id + '"' + (q.answered ? ' disabled' : '') + '>' +
        '<span class="key">' + LETTERS[i] + '</span><span>' + esc(enEs ? p.es : p.en) + '</span></button>';
    }).join('');

    let feedback = '';
    if (q.answered) {
      const ok = q.picked === item.correctId;
      const pickedPart = BY_ID[q.picked];
      const text = ok
        ? '«' + esc(part.es) + '» = «' + esc(part.en) + '». ' + esc(part.respell)
        : '«' + esc(pickedPart.es) + '» significa «' + esc(pickedPart.en) + '». La respuesta correcta es «' + esc(part.es) + '» (' + esc(part.en) + ').';
      feedback = '<div class="quiz-feedback ' + (ok ? 'good' : 'bad') + '" role="status">' +
        '<p class="fb-title"><span class="fb-mark" aria-hidden="true">' + (ok ? '✓' : '✕') + '</span>' + (ok ? '¡Muy bien!' : 'Casi…') + '</p>' +
        '<p class="fb-text">' + text + '</p>' +
        '<div class="fb-example"><p>' + esc(part.example.es) + '<small>' + esc(part.example.en) + '</small></p>' +
        '<button type="button" class="mini-audio" data-audio="' + part.id + ':example" aria-label="Escuchar el ejemplo">' + ICON_SPEAKER + '</button></div>' +
        '</div>';
    }

    const progress = ((q.index + (q.answered ? 1 : 0)) / q.questions.length) * 100;
    const action = q.answered
      ? '<div class="quiz-actions"><button type="button" class="btn btn-primary" id="quiz-next"><span>' + (q.index === q.questions.length - 1 ? 'Ver resultado' : 'Siguiente') + '</span>' + ICON_ARROW + '</button></div>'
      : '';

    els.practiceView.innerHTML =
      '<div class="practice-card">' +
        '<div class="practice-art">' +
          '<img src="assets/parts/' + part.id + '.svg" alt="' + esc(part.es) + ' — ' + esc(part.en) + '" draggable="false">' +
          '<span class="pill pill-count">' + pad2(q.index + 1) + ' / ' + q.questions.length + '</span>' +
          '<span class="pill pill-cat">' + esc(cat ? cat.es : '') + '</span>' +
        '</div>' +
        '<div class="practice-body">' +
          '<div class="quiz-top"><span>Pregunta ' + (q.index + 1) + ' de ' + q.questions.length + '</span><span class="score-pill">Aciertos ' + q.score + ' / ' + q.questions.length + '</span></div>' +
          '<div class="quiz-progress" aria-hidden="true"><i></i></div>' +
          '<p class="quiz-kicker">' + (enEs ? 'Inglés → Español' : 'Español → Inglés') + '</p>' +
          '<h2 class="quiz-question">' + prompt + '</h2>' +
          hear +
          '<div class="quiz-options" role="group" aria-label="Respuestas">' + options + '</div>' +
          feedback +
          action +
        '</div>' +
      '</div>';
    const progressBar = els.practiceView.querySelector('.quiz-progress i');
    if (progressBar) progressBar.style.width = progress + '%';
    applySpeakingUi();
  }

  function answerQuiz(optionId) {
    const q = state.quiz;
    if (!q || q.answered || q.finished) return;
    const item = q.questions[q.index];
    if (!item.optionIds.includes(optionId)) return;
    stopAudio();
    const ok = optionId === item.correctId;
    q.answered = true;
    q.picked = optionId;
    q.answers[q.index] = ok;
    if (ok) q.score += 1;
    renderQuiz();
  }

  function nextQuiz() {
    const q = state.quiz;
    if (!q || !q.answered) return;
    stopAudio();
    if (q.index >= q.questions.length - 1) {
      q.finished = true;
      renderQuiz();
    } else {
      q.index += 1;
      q.answered = false;
      q.picked = null;
      renderQuiz();
    }
  }

  function renderQuizResult() {
    const q = state.quiz;
    const n = q.questions.length;
    const s = q.score;
    let title, sub;
    if (s === n) { title = '¡Perfecto!'; sub = 'Acertaste ' + s + ' de ' + n + '. Ya dominas el vocabulario del cuerpo humano.'; }
    else if (s >= 8) { title = '¡Excelente!'; sub = 'Acertaste ' + s + ' de ' + n + '. Estás muy cerca de dominarlo todo.'; }
    else if (s >= 6) { title = '¡Buen trabajo!'; sub = 'Acertaste ' + s + ' de ' + n + '. Repasa las palabras que fallaste y prueba otra ronda.'; }
    else { title = 'Sigue practicando'; sub = 'Acertaste ' + s + ' de ' + n + '. Explora el modelo con calma y vuelve a intentarlo.'; }
    const dots = q.answers.map(ok => ok
      ? '<i class="ok" title="Correcta" aria-label="Correcta">✓</i>'
      : '<i class="no" title="Incorrecta" aria-label="Incorrecta">✕</i>'
    ).join('');
    els.practiceView.innerHTML =
      '<div class="practice-card"><div class="quiz-result">' +
        '<div class="result-mark" aria-hidden="true">' + s + '</div>' +
        '<h2 class="result-title">' + title + '</h2>' +
        '<p class="result-sub">' + sub + '</p>' +
        '<div class="result-score">' + s + '<small>/ ' + n + '</small></div>' +
        '<div class="result-dots" aria-label="' + s + ' de ' + n + ' correctas">' + dots + '</div>' +
        '<div class="result-actions">' +
          '<button type="button" class="btn btn-primary" data-quiz="retry">' + ICON_REFRESH + '<span>Jugar otra vez</span></button>' +
          '<button type="button" class="btn btn-ghost" data-quiz="explore"><span>Seguir explorando</span></button>' +
        '</div>' +
      '</div></div>';
    applySpeakingUi();
  }

  /* ============================================================
     MODES
     ============================================================ */
  function setMode(mode) {
    if (mode === state.mode) return;
    stopAudio();
    hideTip();
    state.mode = mode;
    $$('.mode-tab').forEach(btn => {
      const on = btn.dataset.mode === mode;
      btn.classList.toggle('is-active', on);
      if (on) btn.setAttribute('aria-current', 'page'); else btn.removeAttribute('aria-current');
    });
    if (mode === 'practice') {
      els.exploreView.hidden = true;
      els.library.hidden = true;
      els.practiceView.hidden = false;
      if (!state.quiz || state.quiz.finished) startQuiz(); else renderQuiz();
    } else {
      els.practiceView.hidden = true;
      els.exploreView.hidden = false;
      els.library.hidden = false;
      updateSelectedZones();
      renderDetail();
    }
  }

  /* ============================================================
     EVENTS
     ============================================================ */
  function bindEvents() {
    // view segments
    $$('.seg-btn').forEach(btn => btn.addEventListener('click', () => switchView(btn.dataset.view)));
    // reproductive system selector (shown in the organs view)
    $$('.repro-btn').forEach(btn => btn.addEventListener('click', () => setRepro(btn.dataset.repro)));

    // zoom controls
    els.zoomIn.addEventListener('click', () => zoomBy(1.35));
    els.zoomOut.addEventListener('click', () => zoomBy(1 / 1.35));
    els.zoomReset.addEventListener('click', () => resetView(false));

    // wheel zoom around cursor
    els.svg.addEventListener('wheel', e => {
      e.preventDefault();
      cancelAnim();
      hideTip();
      const p = pointerToSvg(e.clientX, e.clientY);
      const oldZoom = view.zoom;
      const newZoom = clamp(oldZoom * Math.exp(-e.deltaY * 0.0014), MIN_ZOOM, MAX_ZOOM);
      if (newZoom === oldZoom) return;
      const ratio = newZoom / oldZoom;
      setView({ zoom: newZoom, cx: p.x - (p.x - view.cx) / ratio, cy: p.y - (p.y - view.cy) / ratio });
    }, { passive: false });

    // pointer pan
    els.svg.addEventListener('pointerdown', e => {
      if (drag) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      cancelAnim();
      const scale = Math.min(els.svg.getBoundingClientRect().width * view.zoom / BASE_W, els.svg.getBoundingClientRect().height * view.zoom / BASE_H);
      drag = { id: e.pointerId, startX: e.clientX, startY: e.clientY, view: { ...view }, scale, moved: false, pointerType: e.pointerType };
    });

    window.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.startX, dy = e.clientY - drag.startY;
      if (!drag.moved && Math.hypot(dx, dy) > 5) {
        drag.moved = true;
        suppressClick = true;
        els.svg.classList.add('is-panning');
        hideTip();
        try { els.svg.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
      }
      if (drag.moved) {
        setView({ zoom: drag.view.zoom, cx: drag.view.cx - dx / drag.scale, cy: drag.view.cy - dy / drag.scale });
      }
    });

    function endDrag(e) {
      if (!drag || (e && e.pointerId !== undefined && e.pointerId !== drag.id)) return;
      const wasMoved = drag.moved;
      drag = null;
      els.svg.classList.remove('is-panning');
      try { if (els.svg.hasPointerCapture && els.svg.hasPointerCapture(e.pointerId)) els.svg.releasePointerCapture(e.pointerId); } catch (err) { /* noop */ }
      if (wasMoved) setTimeout(() => { suppressClick = false; }, 0);
    }
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    // zone activation (click = select + zoom)
    els.svg.addEventListener('click', e => {
      if (suppressClick) { e.preventDefault(); e.stopPropagation(); return; }
      const zone = e.target.closest ? e.target.closest('.zone') : null;
      if (!zone || !zoneIsActive(zone)) return;
      selectPart(zone.dataset.part, { zoom: true });
    });

    els.svg.addEventListener('keydown', e => {
      const zone = e.target.closest ? e.target.closest('.zone') : null;
      if (!zone) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (zoneIsActive(zone)) selectPart(zone.dataset.part, { zoom: true });
      }
    });

    // hover tooltip
    els.svg.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch' || (drag && drag.moved)) return;
      const zone = e.target.closest ? e.target.closest('.zone') : null;
      if (zone && zoneIsActive(zone)) showTip(zone, e.clientX, e.clientY); else hideTip();
    });
    els.svg.addEventListener('pointerleave', hideTip);
    els.svg.addEventListener('pointerdown', () => { if (drag) hideTip(); });

    // detail audio / caption audio / quiz audio — one delegated listener
    document.addEventListener('click', e => {
      const target = e.target.closest ? e.target.closest('[data-audio]') : null;
      if (!target) return;
      const parts = String(target.dataset.audio).split(':');
      if (BY_ID[parts[0]]) playAudio(parts[0], parts[1] || 'word');
    });

    // previous / next part
    els.prevBtn.addEventListener('click', () => {
      const list = currentList(), i = currentIndex();
      if (i > 0) selectPart(list[i - 1].id, { zoom: true });
    });
    els.nextBtn.addEventListener('click', () => {
      const list = currentList(), i = currentIndex();
      if (i < list.length - 1) selectPart(list[i + 1].id, { zoom: true });
    });

    // library filters, search, cards
    els.chips.addEventListener('click', e => {
      const chip = e.target.closest ? e.target.closest('.chip') : null;
      if (!chip) return;
      state.filterCat = chip.dataset.cat;
      renderChips();
      renderGrid();
    });
    els.searchInput.addEventListener('input', () => {
      state.search = els.searchInput.value;
      if (state.filterCat !== 'all') { state.filterCat = 'all'; renderChips(); }
      renderGrid();
    });
    els.grid.addEventListener('click', e => {
      const card = e.target.closest ? e.target.closest('.part-card') : null;
      if (card) selectPart(card.dataset.id, { zoom: true, scrollToViewer: true });
    });

    // header tabs
    $$('.mode-tab').forEach(btn => btn.addEventListener('click', () => setMode(btn.dataset.mode)));

    // practice view delegated events
    els.practiceView.addEventListener('click', e => {
      const opt = e.target.closest ? e.target.closest('.option') : null;
      if (opt && !opt.disabled) { answerQuiz(opt.dataset.opt); return; }
      const next = e.target.closest ? e.target.closest('#quiz-next') : null;
      if (next) { nextQuiz(); return; }
      const action = e.target.closest ? e.target.closest('[data-quiz]') : null;
      if (action) {
        if (action.dataset.quiz === 'retry') { startQuiz(); }
        else if (action.dataset.quiz === 'explore') { setMode('explore'); }
      }
    });

    // keyboard shortcuts while exploring
    document.addEventListener('keydown', e => {
      if (state.mode !== 'explore' || e.defaultPrevented) return;
      const tag = (e.target && e.target.tagName ? e.target.tagName : '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const list = currentList(), i = currentIndex();
        const ni = e.key === 'ArrowRight' ? i + 1 : i - 1;
        if (ni >= 0 && ni < list.length) {
          e.preventDefault();
          selectPart(list[ni].id, { zoom: true });
        }
      }
    });

    window.addEventListener('resize', hideTip);
  }

  /* ============================================================
     INIT
     ============================================================ */
  function init() {
    state.view = 'body';
    state.repro = 'female';
    state.currentId = 'head';
    els.svg.dataset.view = 'body';
    els.svg.dataset.repro = 'female';
    els.stage.classList.toggle('view-organs', false);
    els.stage.classList.toggle('view-circulation', false);
    // remember one keyboard-reachable hotspot per part (the "primary" zone)
    $$('#hotspots .zone, #organ-hotspots .zone, #repro-female-hotspots .zone, #repro-male-hotspots .zone, #circulation-hotspots .zone, #head-hotspots .zone, #nervous-hotspots .zone, #skeletal-hotspots .zone, #muscular-hotspots .zone').forEach(z => {
      if (z.getAttribute('tabindex') === '0') z.dataset.primary = 'true';
    });
    updateZoneTabindex();
    renderChips();
    renderGrid();
    updateSelectedZones();
    renderDetail();
    applyView();
    bindEvents();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
