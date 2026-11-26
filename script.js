const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/8GAUWC9ZD9';

(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const ease = t => 1 - Math.pow(1 - t, 3);

  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ===== шапка и бургер ===== */
  const header = $('#header'), burger = $('#burger'), nav = $('#nav');
  const onScroll = () => header.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const closeNav = () => { burger.classList.remove('is-open'); nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); };
  burger.addEventListener('click', () => {
    const o = burger.classList.toggle('is-open');
    nav.classList.toggle('is-open', o);
    burger.setAttribute('aria-expanded', String(o));
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeNav(); });

  /* ===== плавные якоря ===== */
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const href = a.getAttribute('href');
    if (href.length < 2) return;
    const t = href === '#top' ? document.body : $(href);
    if (!t) return;
    e.preventDefault(); closeNav();
    const top = href === '#top' ? 0 : t.getBoundingClientRect().top + scrollY - 64;
    scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
  }));

  /* ===== HERO: три арки чуть смещаются за курсором ===== */
  const fan = $('#fan');
  if (fan && !reduce && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const arches = $$('.arch', fan);
    const base = arches.map(a => getComputedStyle(a).transform);
    let raf = 0, mx = 0, my = 0;
    const draw = () => {
      raf = 0;
      arches.forEach((a, i) => {
        const d = +a.dataset.depth || 10;
        const t = `translate3d(${(mx * d).toFixed(1)}px,${(my * d * .7).toFixed(1)}px,0)`;
        a.style.transform = (base[i] && base[i] !== 'none' ? base[i] + ' ' : '') + t;
      });
    };
    fan.addEventListener('pointermove', e => {
      const b = fan.getBoundingClientRect();
      mx = (e.clientX - b.left) / b.width - .5; my = (e.clientY - b.top) / b.height - .5;
      if (!raf) raf = requestAnimationFrame(draw);
    });
    fan.addEventListener('pointerleave', () => { mx = my = 0; if (!raf) raf = requestAnimationFrame(draw); });
  }

  /* ===== СЦЕНА: бокал собирается по скроллу ===== */
  const scene = $('#scene');
  if (scene) {
    const steps = $$('.step', scene);
    const circle = $('.g-circle'), arrow = $('.g-arrow path'), glass = $('#glass'), rim = $('#rim'), foot = $('.g-foot');
    const cubes = $$('.cube'), liqB = $('#liqB'), liqT = $('#liqT'), wave = $('#liqWave');
    const straw = $('#straw'), wheel = $('#wheel'), bubbles = $$('#bubbles circle'), done = $('#done'), bar = $('#sceneBar');
    const TOP = 508, FILL = 318, WINE = 150;
    let cur = -1;
    const render = () => {
      const r = scene.getBoundingClientRect();
      const total = scene.offsetHeight - innerHeight;
      const p = clamp(-r.top / Math.max(1, total));
      bar.style.transform = `scaleX(${p.toFixed(3)})`;

      const sg = ease(seg(p, 0, .18));
      circle.style.strokeDashoffset = 1 - sg;
      glass.style.strokeDashoffset = 1 - sg;
      arrow.style.strokeDashoffset = 1 - ease(seg(p, .06, .2));
      rim.style.opacity = seg(p, .14, .2);
      foot.style.opacity = seg(p, .14, .2);

      cubes.forEach((c, i) => {
        const s = ease(seg(p, .2 + i * .035, .33 + i * .035));
        c.style.opacity = s;
        c.style.transform = `translate(0,${((1 - s) * -300).toFixed(1)}px) rotate(${((1 - s) * (i % 2 ? 40 : -40)).toFixed(1)}deg)`;
        c.style.transformOrigin = `${+c.getAttribute('x') + 22}px ${+c.getAttribute('y') + 22}px`;
      });

      const L = ease(seg(p, .4, .62));
      const hB = WINE * L, hT = (FILL - WINE) * L;
      liqB.setAttribute('y', TOP - hB); liqB.setAttribute('height', hB);
      liqT.setAttribute('y', TOP - FILL * L); liqT.setAttribute('height', hT);
      wave.setAttribute('transform', `translate(${(-(p * 900) % 60).toFixed(1)} ${(TOP - FILL * L - 1).toFixed(1)})`);
      wave.style.opacity = L > .02 ? 1 : 0;

      const G = ease(seg(p, .62, .78));
      straw.style.opacity = G;
      straw.setAttribute('x2', 262 + (330 - 262) * G); straw.setAttribute('y2', 472 + (40 - 472) * G);
      wheel.style.opacity = ease(seg(p, .68, .8));
      wheel.setAttribute('transform', `translate(300 112) scale(${(.3 + .7 * ease(seg(p, .68, .8))).toFixed(3)}) rotate(${((1 - G) * -90).toFixed(1)})`);

      bubbles.forEach((b, i) => {
        const on = L > .6 ? seg(p, .6, .7) : 0;
        const t = ((p * 3 + i * .23) % 1);
        b.style.opacity = on * Math.sin(t * Math.PI);
        b.setAttribute('transform', `translate(${Math.sin(t * 6 + i) * 6},${(-t * 230).toFixed(1)})`);
      });

      const D = ease(seg(p, .84, .94));
      done.style.opacity = D;
      done.setAttribute('transform', `translate(66 470) rotate(-12) scale(${(.6 + .4 * D).toFixed(3)})`);

      const idx = Math.min(steps.length - 1, Math.floor(p * steps.length * .999));
      if (idx !== cur) { cur = idx; steps.forEach((s, i) => s.classList.toggle('is-on', i === idx)); }
    };
    let tick = 0;
    addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(() => { tick = 0; render(); }); }, { passive: true });
    addEventListener('resize', render);
    render();
  }

  /* ===== ПОДБОР: карта вечера ===== */
  const EV = {
    wedding: ['Свадьба', 'Лёгкие коктейли или игристое на встрече гостей, затем основное меню. Можно сделать фирменный коктейль в цвет свадьбы или с именами пары.'],
    corp: ['Корпоратив', 'На корпоративе бар работает как точка притяжения. Часто добавляют бармен-шоу, мастер-класс или коктейльное казино, а бар оформляют в стиле компании.'],
    bday: ['День рождения, юбилей', 'Авторское меню и стилевая подача под концепцию вечера. Хорошо работает мастер-класс, где гости готовят коктейли сами.'],
    brand: ['Бренд-событие', 'Welcome-зона с брендированием: логотип на стойке, на льду или на пене коктейля, напитки в цветах бренда.'],
    fest: ['Фестиваль, open-air', 'Для больших потоков ставим устойчивый сетап. Проходимость бара до 2200 коктейлей в час, напитки можно продавать на месте.'],
    party: ['Private party', 'Полная конфиденциальность, аккуратный сервис и атмосферная коктейльная карта.']
  };
  const ALC = { key: 'Бар под ключ', own: 'На вашем алкоголе', zero: 'Безалкогольный бар' };
  const ALC_TIP = { own: ' Условия по своему алкоголю лучше заранее уточнить у площадки.', zero: ' Безалкогольные коктейли: версии классики и авторские рецепты с яркой подачей.' };
  const st = { ev: 'wedding', guests: 80, dur: 'long', alc: 'key', add: new Set() };
  const r5 = n => Math.round(n / 5) * 5;
  const set = (id, v) => { const e = $('#' + id); if (e && e.textContent !== v) { e.textContent = v; e.classList.remove('tick'); void e.offsetWidth; e.classList.add('tick'); } };
  let plan = '';
  const renderCard = () => {
    const g = st.guests;
    const [lo, hi] = st.dur === 'long' ? [g * 2.5, g * 3] : [g * 1, g * 2];
    set('rEv', EV[st.ev][0]);
    set('rG', g >= 500 ? '500+' : String(g));
    set('rC', `${r5(lo)}-${r5(hi)}`);
    set('rCR', `${r5(lo * 1.2)}-${r5(hi * 1.2)}`);
    set('rB', g <= 100 ? '1-2' : g >= 400 ? 'вторая стойка и команда больше' : 'по пику нагрузки');
    set('rA', ALC[st.alc]);
    set('rAdd', st.add.size ? [...st.add].join(', ') : 'без дополнений');
    $('#rTip').textContent = EV[st.ev][1] + (ALC_TIP[st.alc] || '');
    plan = [
      `Подбор с сайта: ${EV[st.ev][0]}, ${g >= 500 ? '500+' : g} гостей, ${st.dur === 'long' ? 'вечер 4-6 часов' : 'встреча гостей 1-1,5 часа'}.`,
      `Ориентир по коктейлям: ${r5(lo)}-${r5(hi)} (с запасом +20%: ${r5(lo * 1.2)}-${r5(hi * 1.2)}).`,
      `Формат: ${ALC[st.alc]}.`,
      st.add.size ? `Дополнения: ${[...st.add].join(', ')}.` : ''
    ].filter(Boolean).join(' ');
  };
  const radio = (box, attr, cb) => $$('button', box).forEach(b => b.addEventListener('click', () => {
    $$('button', box).forEach(x => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-checked', x === b); });
    cb(b.dataset[attr]);
  }));
  radio($('#evChips'), 'ev', v => { st.ev = v; renderCard(); });
  radio($('#alcChips'), 'alc', v => { st.alc = v; renderCard(); });
  $$('#durPill [data-pill-item]').forEach(b => b.addEventListener('click', () => {
    $$('#durPill [data-pill-item]').forEach(x => x.setAttribute('aria-checked', x === b));
    st.dur = b.dataset.dur; renderCard();
  }));
  $$('#addChips .chip').forEach(b => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', on);
    on ? st.add.add(b.dataset.add) : st.add.delete(b.dataset.add);
    renderCard();
  }));
  const gIn = $('#guests'), gOut = $('#guestsOut');
  const gFill = () => { const pc = (gIn.value - gIn.min) / (gIn.max - gIn.min) * 100; gIn.style.background = `linear-gradient(90deg,#14191b ${pc}%,#14191b ${pc}%)`; };
  gIn.addEventListener('input', () => {
    st.guests = +gIn.value; gOut.textContent = st.guests >= 500 ? '500+' : st.guests; renderCard();
  });
  renderCard();

  /* ===== ФОРМАТЫ ===== */
  const FMT = [
    ['Свадьбы', 'Светлая эстетика и аккуратная подача. Лёгкие коктейли или игристое на встрече гостей, затем основное меню из классики, авторских и безалкогольных позиций.', 'Фирменный коктейль в цвет свадьбы или с именами пары, пирамида из шампанского.', 'img/ice.jpg', 'Ледяной блок с цветами на свадебной барной стойке'],
    ['Корпоративы', 'Динамичный сервис, авторские коктейли и форматы вовлечения. Бар можно оформить в стиле компании: логотип на стойке, на льду или на пене.', 'Работаем с компаниями по договору со всеми закрывающими документами. Новогодние даты лучше бронировать заранее.', 'img/gatsby.jpg', 'Барное оформление корпоративного мероприятия на фоне экрана'],
    ['Дни рождения, юбилеи, годовщины', 'Авторское меню, стилевая подача и форматы под любую концепцию вечера. Тёплая атмосфера и комфортный сервис для гостей всех возрастов.', 'Коктейльный мастер-класс отлично работает на дне рождения.', 'img/gold.jpg', 'Бокалы с коктейлями на подсвеченной стойке'],
    ['Бренд-ивенты и welcome-зоны', 'Welcome-зона с брендированием, концептуальной подачей и аккуратной работой на первом контакте с гостями.', 'Стойка, лёд, пена коктейля и сам напиток могут нести айдентику бренда.', 'img/boiler.jpg', 'Площадка бренд-события на фоне городских башен'],
    ['Фестивали, концерты, open-air', 'Выездной бар с высокой проходимостью и устойчивым сетапом: до 2200 коктейлей в час, брендирование и продажи напитков на месте.', 'Бар можно поставить на улице, террасе, в шатре или на теплоходе.', 'img/tap.jpg', 'Разлив напитка на open-air площадке'],
    ['Private party и светские рауты', 'Аккуратная подача, авторские вкусы и безупречный сервис для статусных событий. Для private-вечеринок сохраняем полную конфиденциальность.', 'К бару можно добавить DJ-сет и звук под атмосферу вечера.', 'img/dj.jpg', 'Диджей за пультом на вечеринке']
  ];
  const fImg = $('#fmtImg');
  $$('#fmtList button').forEach(b => b.addEventListener('click', () => {
    const d = FMT[+b.dataset.f];
    $$('#fmtList button').forEach(x => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-selected', x === b); });
    $('#fmtT').textContent = d[0]; $('#fmtP').textContent = d[1]; $('#fmtN').textContent = d[2];
    fImg.classList.add('swap');
    setTimeout(() => { fImg.src = d[3]; fImg.alt = d[4]; fImg.onload = () => fImg.classList.remove('swap'); setTimeout(() => fImg.classList.remove('swap'), 300); }, reduce ? 0 : 180);
  }));

  /* ===== отправить карту в форму ===== */
  $('#sendPlan').addEventListener('click', () => {
    const sel = $('#fEvent'); if (sel) sel.value = EV[st.ev][0];
    $('#fGuests').value = st.guests;
    $('#fPlan').value = plan;
    const c = $('#fComment');
    if (!c.value.trim()) c.value = plan;
    const t = $('#order');
    scrollTo({ top: t.getBoundingClientRect().top + scrollY - 20, behavior: reduce ? 'auto' : 'smooth' });
    setTimeout(() => $('#leadForm input[name=name]').focus({ preventScroll: true }), 650);
  });

  /* ===== ФОРМА -> CLOUDFLARE WORKER -> TELEGRAM ===== */
  const form = $('#leadForm'), msg = $('#formMsg');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const label = btn.querySelector('span') || btn;
    const orig = label.textContent;
    const payload = {};
    new FormData(form).forEach((v, k) => { payload[k] = v; });
    if (payload._gotcha) return;
    msg.classList.remove('err');
    if (!String(payload.name || '').trim() || !String(payload.contact || '').trim()) { msg.textContent = 'Заполните имя и контакт'; msg.classList.add('err'); return; }
    if (!payload.consent) { msg.textContent = 'Нужно согласие на обработку персональных данных'; msg.classList.add('err'); return; }
    delete payload.consent;
    if (!payload.plan) delete payload.plan;
    payload.source = 'Твой Бар, лендинг';
    btn.disabled = true; label.textContent = 'Отправляем...';
    try {
      const resp = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      label.textContent = 'Отправлено';
      msg.textContent = 'Спасибо! Мы свяжемся с вами в выбранном мессенджере.';
      form.reset();
    } catch (err) {
      console.warn(err);
      label.textContent = 'Не отправилось';
      msg.textContent = 'Не удалось отправить. Напишите нам в Telegram @tvoybar_zakaz или позвоните +7 995 787-66-76.';
      msg.classList.add('err');
    } finally {
      setTimeout(() => { label.textContent = orig; btn.disabled = false; }, 3000);
    }
  });
})();
