// Дата начала отношений — поменять на настоящую
const START = new Date('2026-06-02T22:30:00');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.addEventListener('copy', (event) => event.preventDefault());
const heartSvg = '<svg viewBox="0 0 24 24"><use href="#heart"/></svg>';
const snowflakeSvg = '<svg viewBox="0 0 32 32"><use href="#snowflake"/></svg>';

// Настоящие полгода: START + 6 месяцев
const HALF_YEAR = new Date(START);
HALF_YEAR.setMonth(HALF_YEAR.getMonth() + 6);
const NEW_YEAR = new Date('2027-01-01T00:00:00');
const NEW_YEAR_HEADING_END = new Date('2027-01-10T00:00:00');
const newYearCards = document.querySelectorAll('.timeline [data-new-year]');

// Пока не наступили полгода — настоящий текст подменяем случайными буквами,
// романтическими словами из love-words.js, чтобы его нельзя было разглядеть
const randomWord = () => LOVE_WORDS[Math.floor(Math.random() * LOVE_WORDS.length)];
const secrets = [...document.querySelectorAll('[data-secret]')].map((el) => {
  const real = el.textContent;
  if (Date.now() < HALF_YEAR) {
    // набираем слова примерно до длины настоящего текста
    let fake = randomWord();
    while (fake.length < real.length - 3) fake += ' ' + randomWord();
    el.textContent = fake;
  }
  return { el, real };
});
const revealSecrets = () => secrets.forEach(({ el, real }) => (el.textContent = real));

// Счётчик
const $ = (id) => document.getElementById(id);
function plural(n, forms) {
  const m10 = n % 10, m100 = n % 100;
  return forms[m10 === 1 && m100 !== 11 ? 0 : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? 1 : 2];
}
let forceUnlock = false;
const newYearLocked = () => Date.now() < NEW_YEAR && !forceUnlock;
let firstCheck = true;
function celebrate(colors = ['#F6C177', '#E05A7A', '#B05CC9', '#FF8FAB', '#FFE8B0'], shape = heartSvg) {
  if (reduceMotion) return;
  for (let i = 0; i < 60; i++) {
    const el = document.createElement('span');
    const size = 10 + Math.random() * 18;
    el.className = 'confetti';
    el.innerHTML = shape;
    el.style.cssText = `left:${Math.random() * 100}vw;width:${size}px;height:${size}px;` +
      `color:${colors[i % colors.length]};animation-duration:${2.5 + Math.random() * 2.5}s;animation-delay:${Math.random() * 1.2}s`;
    document.body.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
  }
}
function updateLock() {
  const newYearCard = $('newYear');
  if (newYearCard.classList.contains('locked')) {
    const left = NEW_YEAR - Date.now();
    if (left <= 0 || forceUnlock) {
      if (!firstCheck && !$('realHalfYear').classList.contains('locked')) {
        celebrate(['#F6C177', '#A4FFBE', '#E4FFFA', '#DC686D'], newYearCard.querySelector('.final__dot').innerHTML);
      }
      newYearCards.forEach((card) => card.classList.remove('locked'));
      $('holidayMomentsGallery').inert = false;
      $('holidayMomentsLock').hidden = true;
      $('holidayMomentsBubble').hidden = true;
    } else {
      updateLockNote(newYearCard, left);
    }
  }
  const card = $('realHalfYear');
  if (!card || !card.classList.contains('locked')) return;
  const left = HALF_YEAR - Date.now();
  const wasFirst = firstCheck;
  firstCheck = false;
  if (left <= 0 || forceUnlock) {
    if (!wasFirst) celebrate(); // праздник — только если открылось на глазах
    revealSecrets();
    $('photoUs').classList.remove('locked');
    document.querySelectorAll('.locked-section :is(.moments__folder, .holiday-reasons)[inert]').forEach((element) => { element.inert = false; });
    document.querySelectorAll('.locked-section').forEach((sec) => sec.classList.remove('is-locked'));
    card.classList.add('unlocking');
    card.classList.remove('locked');
    return;
  }
  updateLockNote(card, left);
}
function updateLockNote(card, left) {
  const total = Math.ceil(left / 60000); // всего минут, округление вверх
  const d = Math.floor(total / 1440);
  const h = Math.floor(total / 60) % 24;
  const m = total % 60;
  // нулевые единицы не показываем: «22 дня 5 часов 12 минут», «3 часа 7 минут», «12 минут»
  const parts = [];
  if (d) parts.push(`${d} ${plural(d, ['день', 'дня', 'дней'])}`);
  if (h) parts.push(`${h} ${plural(h, ['час', 'часа', 'часов'])}`);
  if (m || !parts.length) parts.push(`${m} ${plural(m, ['минуту', 'минуты', 'минут'])}`);
  card.querySelector('.lock-note').textContent =
    `🔒 Откроется через ${parts.join(' ')}` + (d ? '' : '… совсем скоро');
}
const newYearDream = $('newYearDream');
function tick() {
  updateLock();
  const now = Date.now();
  if (newYearDream.disabled && now >= NEW_YEAR) {
    newYearDream.checked = true;
    newYearDream.disabled = false;
    newYearDream.closest('li').classList.add('plans__forever');
  }
  const hero = $('heroTitle');
  const title = now >= NEW_YEAR && now < NEW_YEAR_HEADING_END ? 'И в новом году' : 'Полгода';
  if (hero.textContent !== title) hero.textContent = title;
  let s = Math.max(0, Math.floor((now - START) / 1000));
  $('c-days').textContent = Math.floor(s / 86400);
  $('c-hours').textContent = Math.floor(s / 3600) % 24;
  $('c-min').textContent = Math.floor(s / 60) % 60;
  $('c-sec').textContent = s % 60;
}
tick();
setInterval(tick, 1000);

// Появление при скролле
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// Письмо: печать слетает → клапан открывается → листок вытаскивается →
// конверт уходит → письмо разворачивается → текст печатается
const envelope = $('envelope');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const holidayReasonCards = document.querySelectorAll('.holiday-reasons__card');
holidayReasonCards.forEach((card, index) => {
  card.addEventListener('click', () => {
    if (card.disabled) return;
    if (newYearLocked()) {
      showNewYearBubble(card, $('holidayReasonsBubble'), 'открыть');
      return;
    }
    const opening = card.getAttribute('aria-expanded') === 'false';
    card.setAttribute('aria-expanded', opening);
    if (opening) {
      card.setAttribute('aria-describedby', card.getAttribute('aria-controls'));
      card.classList.remove('is-next');
      const next = holidayReasonCards[index + 1];
      if (next?.disabled) {
        next.disabled = false;
        next.classList.add('is-next');
      }
    } else {
      card.removeAttribute('aria-describedby');
    }

    card.querySelector('.holiday-reasons__snow')?.remove();
    if (!opening || reduceMotion) return;
    const snow = document.createElement('span');
    snow.className = 'holiday-reasons__snow';
    snow.setAttribute('aria-hidden', 'true');
    snow.innerHTML = snowflakeSvg.repeat(3);
    snow.addEventListener('animationend', () => snow.remove(), { once: true });
    card.append(snow);
  });
});
document.querySelectorAll('.moments__open').forEach((button) => {
  const dialog = $(button.getAttribute('aria-controls'));
  button.addEventListener('click', async () => {
    if (button.classList.contains('is-open')) return;
    button.classList.add('is-open');
    if (!reduceMotion) await wait(300);
    dialog.showModal();
  });
  dialog.addEventListener('close', () => {
    button.classList.remove('is-open');
    button.focus({ preventScroll: true });
  });
});
function typeLetter() {
  const p = $('letterText');
  const text = p.dataset.text;
  if (reduceMotion) { p.textContent = text; return; }
  const characters = [...text];
  let i = 0;
  const t = setInterval(() => {
    p.textContent += characters[i++];
    if (i >= characters.length) clearInterval(t);
  }, 36);
}
// Пока не наступили полгода — конверт заперт, вылезает смайлик
const newYearBubbleTimers = new WeakMap();
function showNewYearBubble(trigger, bubble, action) {
  const mins = Math.max(1, Math.ceil((NEW_YEAR - Date.now()) / 60000));
  const n = mins.toLocaleString('ru-RU');
  bubble.querySelector('.env-bubble__text').textContent =
    `Ого, ещё ${n} ${plural(mins, ['минута', 'минуты', 'минут'])}, а ты уже спешишь ${action}!`;
  bubble.hidden = false;
  bubble.classList.remove('is-pop');
  void bubble.offsetWidth; // перезапуск анимации при повторном нажатии
  bubble.classList.add('is-pop');
  trigger.classList.remove('is-shake');
  void trigger.offsetWidth;
  trigger.classList.add('is-shake');
  clearTimeout(newYearBubbleTimers.get(bubble));
  newYearBubbleTimers.set(bubble, setTimeout(() => { bubble.hidden = true; }, 3500));
}
$('holidayMomentsLock').addEventListener('click', (event) => {
  if (newYearLocked()) showNewYearBubble(event.currentTarget, $('holidayMomentsBubble'), 'посмотреть');
});
// Разделы «Наши моменты», «За что я тебя люблю», «Наши мечты» — до полгода закрыты
document.querySelectorAll('.locked-section').forEach((sec) => {
  const bubble = sec.querySelector('.lock-bubble');
  let timer;
  sec.addEventListener('click', () => {
    if (!sec.classList.contains('is-locked')) return;
    const mins = Math.max(1, Math.ceil((HALF_YEAR - Date.now()) / 60000));
    bubble.querySelector('.env-bubble__text').textContent =
      `Ого, ещё ${mins.toLocaleString('ru-RU')} ${plural(mins, ['минута', 'минуты', 'минут'])}, а ты уже спешишь ${sec.dataset.verb}!`;
    bubble.hidden = false;
    bubble.classList.remove('is-pop'); void bubble.offsetWidth; bubble.classList.add('is-pop');
    clearTimeout(timer);
    timer = setTimeout(() => { bubble.hidden = true; }, 3500);
  });
});

let envelopeOpened = false;
envelope.addEventListener('click', async () => {
  if (envelopeOpened) return;
  if (newYearLocked()) { showNewYearBubble(envelope, $('envBubble'), 'почитать'); return; }
  envelopeOpened = true;
  $('envBubble').hidden = true;
  const stage = $('envStage');
  const letter = $('letter');
  if (!reduceMotion) {
    stage.classList.add('is-open-stage');
    envelope.classList.add('is-open');    // печать + клапан
    await wait(800);
    envelope.classList.add('is-pulled');  // листок выезжает
    await wait(1200);
    stage.classList.add('is-done');       // конверт уходит вниз
    await wait(500);
  }
  stage.hidden = true;
  letter.hidden = false;
  if (!reduceMotion) {
    letter.classList.add('is-unfolding');
    await wait(1100);
  }
  typeLetter();
});

// «Любить друг друга всю жизнь!» — выполнено навсегда, снять галочку нельзя
document.querySelectorAll('[data-forever]').forEach((box) => {
  box.checked = !box.disabled; // браузер мог восстановить старое состояние формы
  box.addEventListener('click', (e) => {
    e.preventDefault(); // галочка остаётся
    const li = box.closest('li');
    li.classList.remove('is-nope');
    void li.offsetWidth;
    li.classList.add('is-nope');
  });
});

// Падающие сердечки
function spawnPetal() {
  const el = document.createElement('span');
  const size = 10 + Math.random() * 16;
  const month = new Date().getMonth();
  const isWinter = month === 11 || month <= 1;
  el.className = isWinter ? 'petal petal--snow' : 'petal';
  el.innerHTML = isWinter ? snowflakeSvg : heartSvg;
  el.style.cssText = `left:${Math.random() * 100}vw;width:${size}px;height:${size}px;animation-duration:${8 + Math.random() * 6}s`;
  document.querySelector('.petals').appendChild(el);
  el.addEventListener('animationend', () => el.remove());
  setTimeout(spawnPetal, isWinter ? 600 : 900);
}
if (!reduceMotion) spawnPetal();

// Дебаг: клик по слову «начало» в финале → пароль → открыть всё скрытое
const DEBUG_PASSWORD = '0206'; // поменять на свой
$('debugUnlock').addEventListener('click', () => {
  const pass = prompt('Пароль:');
  if (pass === null) return;
  if (pass === DEBUG_PASSWORD) {
    forceUnlock = true;
    updateLock();
  } else {
    alert('Неверный пароль');
  }
});

// Салют из сердечек на финальном сердце
$('bigHeart').addEventListener('click', (ev) => {
  const r = ev.currentTarget.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  for (let i = 0; i < 24; i++) {
    const el = document.createElement('span');
    const a = (Math.PI * 2 * i) / 24, d = 80 + Math.random() * 120, size = 14 + Math.random() * 14;
    el.className = 'burst';
    el.innerHTML = heartSvg;
    el.style.cssText = `left:${cx - size / 2}px;top:${cy - size / 2}px;width:${size}px;height:${size}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px`;
    document.body.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
  }
});

// Плеер «наша песня» (треки — music/playlist.js, собирается scripts/build_playlist.py)
(() => {
  const tracks = window.PLAYLIST || [];
  if (!tracks.length) return;
  const player = $('player'), audio = $('audio'), cover = $('playerCover');
  let idx = 0;
  function load(i) {
    idx = (i + tracks.length) % tracks.length;
    const t = tracks[idx];
    audio.src = t.src;
    $('playerTitle').textContent = t.artist ? `${t.artist} — ${t.title}` : t.title;
    $('playerTitle').title = $('playerTitle').textContent;
    if (t.cover) { cover.src = t.cover; cover.hidden = false; } else { cover.hidden = true; }
  }
  // Громкость сердечками: 🖤 25% → ❤️ 50% → 💖 100%
  const LEVELS = [{ icon: '🖤', v: 0.25 }, { icon: '❤️', v: 0.5 }, { icon: '💖', v: 1 }];
  let level = 1;
  try {
    const saved = localStorage.getItem('volLevel');
    if (saved !== null && +saved >= 0 && +saved < LEVELS.length) level = +saved;
  } catch (e) {}
  // На iPhone audio.volume не меняется — там громкость через Web Audio
  audio.volume = 0.5;
  const volumeLocked = audio.volume === 1;
  audio.volume = 1;
  let gain = null;
  const output = () => (gain ? gain.gain.value : audio.volume);
  const setOutput = (v) => { if (gain) gain.gain.value = v; else audio.volume = v; };
  function ensureGain() {
    if (!volumeLocked || gain) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const node = ctx.createGain();
      ctx.createMediaElementSource(audio).connect(node).connect(ctx.destination);
      gain = node;
      if (ctx.state === 'suspended') ctx.resume();
    } catch (e) { /* остаётся системная громкость */ }
  }
  const target = () => LEVELS[level].v;
  function renderVol() {
    const b = $('volBtn');
    b.textContent = LEVELS[level].icon;
    b.setAttribute('aria-label', `Громкость: ${LEVELS[level].v * 100}%`);
    b.title = `${LEVELS[level].v * 100}%`;
  }
  let fading;
  function fadeIn() {
    clearInterval(fading);
    setOutput(0);
    fading = setInterval(() => {
      const v = Math.min(target(), output() + target() / 20);
      setOutput(v);
      if (v >= target()) clearInterval(fading);
    }, 75); // ~1,5 с плавного нарастания
  }
  $('volBtn').addEventListener('click', () => {
    level = (level + 1) % LEVELS.length;
    try { localStorage.setItem('volLevel', level); } catch (e) {}
    clearInterval(fading);
    setOutput(target());
    renderVol();
    const b = $('volBtn');
    b.classList.remove('is-bump'); void b.offsetWidth; b.classList.add('is-bump');
  });
  renderVol();
  async function play() {
    ensureGain();
    try { await audio.play(); fadeIn(); } catch (e) { /* браузер не дал запустить */ }
  }
  audio.addEventListener('play', () => {
    player.classList.add('is-playing');
    $('playBtn').setAttribute('aria-label', 'Пауза');
  });
  audio.addEventListener('pause', () => {
    player.classList.remove('is-playing');
    $('playBtn').setAttribute('aria-label', 'Включить нашу песню');
  });
  audio.addEventListener('ended', () => { load(idx + 1); play(); });
  $('playBtn').addEventListener('click', () => (audio.paused ? play() : audio.pause()));
  $('nextBtn').addEventListener('click', () => { load(idx + 1); play(); });
  $('nextBtn').hidden = tracks.length < 2;
  load(0);
  player.hidden = false;
})();
