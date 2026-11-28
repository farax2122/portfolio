import { profile, wizardSteps, type WizardStep } from './data';

type Answers = Record<string, string | string[]>;

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text?: string) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};

/** Testo del brief, usato sia nel riepilogo sia nella mail. */
export function buildBrief(answers: Answers) {
  const lines = ['BRIEF PROGETTO', '='.repeat(40)];
  for (const s of wizardSteps) {
    if (s.kind === 'form') {
      for (const f of s.fields) {
        const v = String(answers[f.id] ?? '').trim();
        if (v) lines.push(f.type === 'textarea' ? `${f.short}:\n  ${v.replace(/\n/g, '\n  ')}` : `${f.short.padEnd(12)} ${v}`);
      }
    } else {
      const v = answers[s.id];
      lines.push(`${s.short.padEnd(12)} ${Array.isArray(v) ? v.join(', ') : v ?? '—'}`);
    }
  }
  return lines.join('\n');
}

/** Wizard a step per raccogliere le esigenze di chi vuole sviluppare un'idea. */
export function initWizard(root: HTMLElement) {
  const answers: Answers = {};
  const total = wizardSteps.length;
  let i = 0;
  let err: HTMLElement | null = null;

  const valid = (s: WizardStep) => {
    if (s.kind === 'single') return answers[s.id] ? '' : 'Scegli un\'opzione per continuare.';
    if (s.kind === 'multi') return (answers[s.id] as string[] | undefined)?.length ? '' : 'Seleziona almeno una voce.';
    for (const input of root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('.wz-field input, .wz-field textarea'))
      if (!input.checkValidity()) {
        input.focus();
        return input.type === 'email' && input.value ? 'Email non valida.' : 'Compila i campi obbligatori (*).';
      }
    return '';
  };

  const go = (to: number) => {
    i = Math.max(0, Math.min(total, to));
    render(true);
  };
  const next = () => {
    const msg = valid(wizardSteps[i]);
    if (msg && err) err.textContent = msg;
    else go(i + 1);
  };

  function stepView(s: WizardStep) {
    const body = el('div', 'wz-body');
    body.append(el('h3', '', s.title), el('p', 'wz-hint', s.hint));

    if (s.kind === 'form') {
      const fields = el('div', 'wz-fields');
      for (const f of s.fields) {
        const label = el('label', 'wz-field');
        label.append(el('span', '', f.label + (f.required ? ' *' : '')));
        const input = f.type === 'textarea' ? el('textarea') : Object.assign(el('input'), { type: f.type });
        input.name = f.id;
        input.required = !!f.required;
        input.placeholder = f.placeholder ?? '';
        input.value = String(answers[f.id] ?? '');
        input.addEventListener('input', () => (answers[f.id] = input.value));
        label.append(input);
        fields.append(label);
      }
      body.append(fields);
    } else {
      const opts = el('div', 'wz-options');
      opts.setAttribute('role', 'group');
      opts.setAttribute('aria-label', s.title);
      for (const o of s.options) {
        const b = el('button', 'wz-opt');
        b.type = 'button';
        const current = () => (s.kind === 'multi' ? ((answers[s.id] as string[] | undefined) ?? []).includes(o.label) : answers[s.id] === o.label);
        b.setAttribute('aria-pressed', String(current()));
        b.append(el('span', 'wz-ico', o.icon), el('b', '', o.label), el('small', '', o.desc));
        b.addEventListener('click', () => {
          if (s.kind === 'multi') {
            const set = new Set((answers[s.id] as string[] | undefined) ?? []);
            if (!set.delete(o.label)) set.add(o.label);
            answers[s.id] = [...set];
          } else answers[s.id] = o.label;
          opts.querySelectorAll('.wz-opt').forEach((x, k) => x.setAttribute('aria-pressed', String(s.kind === 'multi' ? (answers[s.id] as string[]).includes(s.options[k].label) : x === b)));
          if (err) err.textContent = '';
          if (s.kind === 'single') setTimeout(next, 260); // scelta singola: avanza da solo
        });
        opts.append(b);
      }
      body.append(opts);
    }

    const nav = el('div', 'wz-nav');
    const back = el('button', 'wz-btn', '← indietro');
    back.type = 'button';
    back.disabled = i === 0;
    back.addEventListener('click', () => go(i - 1));
    err = el('p', 'wz-err');
    err.setAttribute('role', 'alert');
    const fwd = el('button', 'wz-btn primary', i === total - 1 ? 'genera brief →' : 'avanti →');
    fwd.type = 'button';
    fwd.addEventListener('click', next);
    nav.append(back, err, fwd);
    body.append(nav);
    return body;
  }

  function summary() {
    const brief = buildBrief(answers);
    const body = el('div', 'wz-body');
    body.append(el('h3', '', 'Ecco il tuo brief'), el('p', 'wz-hint', 'Controllalo e invialo: ti rispondo con una prima valutazione di fattibilità, tempi e costi.'));
    body.append(el('pre', 'wz-brief', brief));

    const actions = el('div', 'wz-nav');
    const edit = el('button', 'wz-btn', '← modifica');
    edit.type = 'button';
    edit.addEventListener('click', () => go(total - 1));
    const copy = el('button', 'wz-btn', 'copia brief');
    copy.type = 'button';
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(brief);
        copy.textContent = 'copiato ✓';
      } catch {
        copy.textContent = 'copia non riuscita';
      }
    });
    const mailto = profile.links.find((l) => l.href.startsWith('mailto:'))?.href ?? 'mailto:';
    const send = el('a', 'wz-btn primary', 'invia via email →');
    send.href = `${mailto}?subject=${encodeURIComponent(`Nuovo progetto: ${answers.tipo ?? 'idea'} — ${answers.nome ?? ''}`)}&body=${encodeURIComponent(brief)}`;
    actions.append(edit, copy, send);
    body.append(actions);
    return body;
  }

  function render(focus: boolean) {
    const done = i >= total;
    const head = el('div', 'wz-head');
    head.append(el('span', 'wz-prompt', done ? '$ cat brief.txt' : `$ ./project-wizard --step ${i + 1}/${total}`), el('span', 'wz-pct', `${Math.round((i / total) * 100)}%`));
    const bar = el('div', 'wz-bar');
    const fill = el('i');
    fill.style.width = `${(i / total) * 100}%`;
    bar.append(fill);
    const dots = el('ol', 'wz-steps');
    wizardSteps.forEach((s, k) => {
      const li = el('li', k < i ? 'done' : k === i ? 'on' : '', s.short);
      if (k < i) li.addEventListener('click', () => go(k));
      dots.append(li);
    });
    root.replaceChildren(head, bar, dots, done ? summary() : stepView(wizardSteps[i]));
    if (!focus) return;
    if (root.getBoundingClientRect().top < 0) root.scrollIntoView({ block: 'start' });
    root.querySelector<HTMLElement>('.wz-field input, .wz-field textarea, .wz-opt, .wz-btn.primary')?.focus({ preventScroll: true });
  }

  root.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target instanceof HTMLInputElement) {
      e.preventDefault();
      next();
    }
  });
  render(false);
}
