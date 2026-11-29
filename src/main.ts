import './style.css';
import { profile, devSkills, devProjects, devices, protoSkills, protoSteps } from './data';
import { createDevice } from './device';
import { initWizard } from './wizard';

const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector(s) as T;
const $$ = <T extends HTMLElement = HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)];
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const GLYPHS = '!<>-_\\/[]{}=+*^?#01アカサタ';
const rnd = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];
const bar = (lvl: number, n = 20) => '█'.repeat(Math.round((lvl / 100) * n)).padEnd(n, '░');

// ---------- contenuti da data.ts
$$('[data-name]').forEach((el) => (el.textContent = profile.name));
document.title = `${profile.name} — Dev & 3D Prototyping`;
$('#year').textContent = String(new Date().getFullYear());

$('#dev-skills').innerHTML = devSkills
  .map((s) => `<div class="skill reveal" data-level="${s.level}"><span class="skill-name">${s.name}</span><span class="skill-bar">${bar(0)}</span><span class="skill-pct">0%</span></div>`)
  .join('');

$('#dev-projects').innerHTML = devProjects
  .map((p) => `<a class="project reveal" href="${p.link}"><span class="path">~/progetti/${p.slug}</span><h4>${p.title}</h4><p>${p.desc}</p><div class="tags">${p.tags.map((t) => `<span>${t}</span>`).join('')}</div></a>`)
  .join('');

$('#device-cards').innerHTML = devices
  .map(
    (d, i) => `<article class="device-card reveal${i === 0 ? ' featured' : ''}">
      <span class="no">DEV-${String(i + 1).padStart(2, '0')} · ${d.kind}</span>
      <h3>${d.name}</h3>
      <p>${d.desc}</p>
      <dl>${d.specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      <div class="tags">${d.tags.map((t) => `<span>${t}</span>`).join('')}</div>
      ${d.link ? `<a class="wz-btn" href="${d.link}">${d.linkLabel ?? 'dettagli →'}</a>` : ''}
    </article>`,
  )
  .join('');

$('#proto-skills').innerHTML = protoSkills
  .map((s, i) => `<div class="bp-card reveal"><span class="no">PART-${String(i + 1).padStart(3, '0')}</span><h4>${s.name}</h4><p>${s.desc}</p><div class="meter"><i style="--w:${s.level}%"></i><span>${s.level}%</span></div></div>`)
  .join('');

$('#steps').innerHTML = protoSteps.map((s) => `<article class="step"><span class="tag">${s.tag}</span><h3>${s.title}</h3><p>${s.text}</p></article>`).join('');
const stepEls = $$('.step');

$('#contact-links').innerHTML = profile.links.map((l) => `<a href="${l.href}" target="_blank" rel="noopener">${l.label}</a>`).join('');

// ---------- effetti testo
function scramble(el: HTMLElement, to = el.dataset.text ?? el.textContent ?? '', ms = 900) {
  const t0 = performance.now();
  const tick = (now: number) => {
    const k = clamp((now - t0) / ms);
    el.textContent = [...to].map((c, i) => (c === ' ' || i / to.length < k ? c : rnd())).join('');
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/** Transizione deterministica a → b guidata da p (0..1), con caratteri casuali sul fronte. */
function morph(a: string, b: string, p: number) {
  return [...b].map((c, i) => {
    const k = clamp((p * (b.length + 4) - i) / 4);
    return k >= 1 ? c : k <= 0 ? a[i] ?? ' ' : rnd();
  }).join('');
}

function typeLines(el: HTMLElement, lines: string[]) {
  let li = 0, ci = 0;
  const step = () => {
    if (li >= lines.length) return void el.insertAdjacentHTML('beforeend', '<span class="blink">█</span>');
    const line = lines[li];
    if (ci === 0) {
      const span = document.createElement('span');
      if (line.startsWith('$')) span.className = 'c';
      el.append(span);
    }
    (el.lastElementChild as HTMLElement).textContent += line[ci++] ?? '';
    if (ci >= line.length) {
      el.append('\n');
      li++;
      ci = 0;
      setTimeout(step, 280);
    } else setTimeout(step, line.startsWith('$') ? 55 : 14);
  };
  step();
}

function fillBar(el: HTMLElement) {
  const lvl = Number(el.dataset.level), b = el.querySelector('.skill-bar')!, pc = el.querySelector('.skill-pct')!, t0 = performance.now();
  const tick = (now: number) => {
    const k = clamp((now - t0) / 1300);
    const v = Math.round(lvl * (1 - (1 - k) ** 3));
    b.textContent = bar(v);
    pc.textContent = `${v}%`;
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// ---------- reveal on scroll
const io = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const el = e.target as HTMLElement;
      io.unobserve(el);
      el.classList.add('in');
      el.querySelectorAll<HTMLElement>('.scramble').forEach((s) => scramble(s));
      if (el.classList.contains('scramble')) scramble(el);
      if (el.classList.contains('skill')) fillBar(el);
      if (el.classList.contains('typer')) typeLines($('#whoami'), profile.whoami);
    }
  },
  { threshold: 0.2 },
);
$$('.reveal').forEach((el) => io.observe(el));

// ---------- tilt delle card progetto
for (const card of $$('.project')) {
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    card.style.setProperty('--rx', `${(0.5 - y) * 12}deg`);
    card.style.setProperty('--ry', `${(x - 0.5) * 12}deg`);
    card.style.setProperty('--mx', `${x * 100}%`);
    card.style.setProperty('--my', `${y * 100}%`);
  });
  card.addEventListener('pointerleave', () => {
    card.style.setProperty('--rx', '0deg');
    card.style.setProperty('--ry', '0deg');
  });
}

initWizard($('#wizard'));

// ---------- navigazione: salti lunghi senza attraversare tutta la pagina
// Lo smooth scroll fino ai contatti passava da viewer 3D, ponti e reveal a tutta velocità (scatti).
// Oltre 2 schermate: overlay "glitch", salto istantaneo, overlay via.
const jump = document.createElement('div');
jump.className = 'jump';
jump.setAttribute('aria-hidden', 'true');
document.body.append(jump);
function jumpTo(hash: string, label = hash) {
  const target = document.querySelector<HTMLElement>(hash);
  if (!target) return;
  const y = target.getBoundingClientRect().top + scrollY;
  window.history.pushState(null, '', hash);
  if (reduced || Math.abs(y - scrollY) < innerHeight * 2) return window.scrollTo({ top: y, behavior: reduced ? 'instant' : 'smooth' });
  jump.dataset.label = `> cd ${label}`;
  jump.classList.add('on');
  setTimeout(() => {
    window.scrollTo({ top: y, behavior: 'instant' });
    requestAnimationFrame(() => requestAnimationFrame(() => jump.classList.remove('on')));
  }, 220);
}
document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
  if (!a || a.hash.length < 2) return;
  e.preventDefault();
  jumpTo(a.hash, a.textContent?.trim() || a.hash);
});

// ---------- foto reale: avvio / live
const realPhoto = $('#real-photo');
realPhoto.addEventListener('click', (e) => {
  const shot = (e.target as HTMLElement).closest<HTMLElement>('button[data-shot]')?.dataset.shot;
  if (shot) realPhoto.dataset.shot = shot;
});

// ---------- terminale interattivo
const out = $('#term-out'), input = $<HTMLInputElement>('#term-in');
const goProto = () => (jumpTo('#proto', './3d'), 'avvio modalità prototipazione... ⬡');
const commands: Record<string, () => string | void> = {
  help: () => 'comandi: whoami · skills · projects · devices · contact · idea · oled · 3d · clear · sudo',
  devices: () => devices.map((d) => `${d.name.padEnd(30)} ${d.specs[0][1]}`).join('\n'),
  idea: () => (jumpTo('#contact', './project-wizard'), 'apro il wizard: raccontami la tua idea →'),
  whoami: () => `${profile.name} — ${profile.role}`,
  skills: () => devSkills.map((s) => `${s.name.padEnd(28)} [${bar(s.level)}] ${s.level}%`).join('\n'),
  projects: () => devProjects.map((p) => `./${p.slug.padEnd(16)} ${p.title}`).join('\n'),
  contact: () => profile.links.map((l) => `${l.label.padEnd(12)} ${l.href}`).join('\n'),
  oled: goProto,
  '3d': goProto,
  clear: () => void (out.textContent = ''),
  sudo: () => 'permesso negato. bel tentativo 😏',
};
const print = (text: string, cls = '') => {
  const d = document.createElement('div');
  d.textContent = text;
  d.className = cls;
  out.append(d);
  out.scrollTop = out.scrollHeight;
};
print("faraci-sh v1.0 — digita 'help' per la lista comandi", 'c');
const history: string[] = [];
let hIdx = 0;
input.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    hIdx = clamp(hIdx + (e.key === 'ArrowUp' ? -1 : 1), 0, history.length);
    input.value = history[hIdx] ?? '';
    return e.preventDefault();
  }
  if (e.key !== 'Enter') return;
  const cmd = input.value.trim();
  input.value = '';
  if (!cmd) return;
  history.push(cmd);
  hIdx = history.length;
  print(`$ ${cmd}`, 'c');
  const fn = commands[cmd.split(/\s+/)[0].toLowerCase()];
  const res = fn ? fn() : `comando non trovato: ${cmd} — prova 'help'`;
  if (res) print(res);
});

// ---------- matrix rain (hero, lato dev)
const matrixCanvas = $<HTMLCanvasElement>('#matrix');
const mctx = matrixCanvas.getContext('2d')!;
const FS = 16;
let drops: number[] = [];
const resizeMatrix = () => {
  matrixCanvas.width = matrixCanvas.offsetWidth;
  matrixCanvas.height = matrixCanvas.offsetHeight;
  drops = Array.from({ length: Math.ceil(matrixCanvas.width / FS) }, () => Math.random() * -60);
};
resizeMatrix();
addEventListener('resize', resizeMatrix);
const matrixStep = () => {
  mctx.fillStyle = 'rgba(3, 6, 4, 0.09)';
  mctx.fillRect(0, 0, matrixCanvas.width, matrixCanvas.height);
  mctx.font = `${FS}px "JetBrains Mono", monospace`;
  drops.forEach((y, i) => {
    mctx.fillStyle = Math.random() > 0.96 ? '#e4ffee' : '#2bff7a';
    mctx.fillText(rnd(), i * FS, y * FS);
    drops[i] = y * FS > matrixCanvas.height && Math.random() > 0.975 ? 0 : y + 1;
  });
};

// ---------- hero split
const hero = $('#top');
let split = 50, splitTarget = 50, pointerIn = false;
hero.addEventListener('pointermove', (e) => {
  pointerIn = true;
  splitTarget = clamp((e.clientX / innerWidth) * 100, 10, 90);
});
hero.addEventListener('pointerleave', () => (pointerIn = false));
// nome su due righe in entrambe le metà, così lo split taglia lo stesso blocco
$$('.hero h1').forEach((h) => (h.innerHTML = profile.name.split(' ').map((w) => `<span>${w}</span>`).join('')));
$$('#hero-title span').forEach((s) => scramble(s, s.textContent ?? '', 1400));

// ---------- loop principale
let device: ReturnType<typeof createDevice> | null = null;
try {
  device = createDevice($<HTMLCanvasElement>('#device'), $('#tip'));
} catch (err) {
  console.warn('WebGL non disponibile', err);
}
const proto = $('#proto'), progressBar = $('#progress');
// ponti tra le due metà: --p = quanto è "proto" (0 = dev, 1 = proto), qualunque sia la direzione
const bridges = $$('.bridge').map((el) => ({
  el,
  from: el.dataset.from!,
  to: el.dataset.to!,
  toProto: el.dataset.to === 'HARDWARE',
  word: el.querySelector<HTMLElement>('.bridge-word')!,
  pct: el.querySelector<HTMLElement>('.bridge-pct')!,
  last: -1,
  lastText: 0,
}));
const modeEls = $$('[data-mode]').filter((el) => el !== document.body);
const hudLayer = $('#hud-layer'), hudZ = $('#hud-z'), rail = $('#proto-rail');
// Posizioni delle sezioni misurate una volta (e a ogni resize): nel loop si usa solo scrollY,
// così nessuna lettura di layout forzata a ogni frame (causa principale degli scatti allo scroll).
const boxes = new Map<HTMLElement, { top: number; h: number }>();
let maxScroll = 1;
const measure = () => {
  for (const el of [hero, proto, ...bridges.map((b) => b.el), ...modeEls]) {
    const r = el.getBoundingClientRect();
    boxes.set(el, { top: r.top + scrollY, h: r.height });
  }
  maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
};
measure();
new ResizeObserver(measure).observe(document.body);
let sy = scrollY;
const sectionProgress = (el: HTMLElement) => {
  const b = boxes.get(el)!;
  return clamp((sy - b.top) / (b.h - innerHeight));
};
const visible = (el: HTMLElement) => {
  const b = boxes.get(el)!;
  return b.top + b.h > sy && b.top < sy + innerHeight;
};
const atMiddle = (el: HTMLElement) => {
  const b = boxes.get(el)!, mid = sy + innerHeight / 2;
  return b.top <= mid && b.top + b.h > mid;
};
const setText = (el: HTMLElement, s: string) => {
  if (el.textContent !== s) el.textContent = s;
};
let lastMatrix = 0, protoWasVisible = false;

function frame(t: number) {
  sy = scrollY;
  // hero
  if (visible(hero)) {
    if (!pointerIn) splitTarget = 50 + Math.sin(t * 0.0006) * 12;
    split += (splitTarget - split) * 0.08;
    hero.style.setProperty('--split', `${split}%`);
    if (!reduced && t - lastMatrix > 33) {
      matrixStep();
      lastMatrix = t;
    }
  }

  progressBar.style.transform = `scaleX(${clamp(sy / maxScroll)})`;

  // ponti software ⇄ hardware + modalità corrente (sezione al centro dello schermo)
  let mode = document.body.dataset.mode;
  for (const b of bridges) {
    if (!visible(b.el)) continue;
    const bp = sectionProgress(b.el), protoness = b.toProto ? bp : 1 - bp;
    if (bp !== b.last) {
      b.el.style.setProperty('--p', protoness.toFixed(3)); // sfondo: solo opacity/transform, composito su GPU
      // testo con glow: ridisegnarlo costa, quindi lo aggiorno a ~20fps invece che a ogni frame
      if (t - b.lastText > 50 || bp === 0 || bp === 1) {
        b.word.style.setProperty('--pc', protoness.toFixed(2));
        setText(b.word, morph(b.from, b.to, bp));
        setText(b.pct, `${Math.round(bp * 100)}% · ${protoness < 0.5 ? 'compiling' : 'slicing'}`);
        b.lastText = t;
      }
      b.last = bp;
    }
    if (atMiddle(b.el)) mode = protoness < 0.5 ? 'dev' : 'proto';
  }
  for (const el of modeEls) if (atMiddle(el)) mode = el.dataset.mode;
  if (document.body.dataset.mode !== mode) document.body.dataset.mode = mode;

  // viewer 3D
  const protoVisible = visible(proto);
  if (protoVisible) {
    const pp = sectionProgress(proto);
    let label = '', phaseK = 0;
    stepEls.forEach((el, i) => {
      const s = protoSteps[i], on = pp >= s.from && pp < s.to;
      el.classList.toggle('on', on);
      if (on) {
        label = s.oled;
        phaseK = clamp((pp - s.from) / (s.to - s.from));
      }
    });
    setText(hudLayer, `LAYER ${String(Math.round(pp * 240)).padStart(3, '0')}/240`);
    setText(hudZ, `Z ${(pp * 48).toFixed(2)}mm`);
    rail.style.transform = `scaleY(${pp})`;
    device?.update(pp, label, phaseK, t);
  } else if (protoWasVisible) device?.hideTip();
  protoWasVisible = protoVisible;

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
