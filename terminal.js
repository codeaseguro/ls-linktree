(function () {
  'use strict';

  const TYPE_MS = 35;
  const STEP_MS = 90;
  const PAUSE_MS = 120;

  const animate = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (animate) document.documentElement.classList.add('booting');

  document.addEventListener('DOMContentLoaded', () => {
    const screen = document.getElementById('screen');
    const output = document.getElementById('output');
    const form = document.getElementById('prompt');
    const input = document.getElementById('input');
    const linkList = document.getElementById('links');
    const whoami = document.getElementById('whoami');
    const finePointer = matchMedia('(pointer: fine)').matches;

    const links = new Map();
    linkList.querySelectorAll('a[data-cmd]').forEach((a) => links.set(a.dataset.cmd.toLowerCase(), a));

    function el(tag, className, text) {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (text !== undefined) node.textContent = text;
      return node;
    }

    function entry(...children) {
      const wrapper = el('div', 'entry');
      wrapper.append(...children);
      output.append(wrapper);
    }

    function echo(raw) {
      const line = el('p', 'line');
      const ps1 = el('span', 'ps1', '$');
      ps1.setAttribute('aria-hidden', 'true');
      line.append(ps1, ' ', el('span', 'cmd', raw));
      return line;
    }

    function row(name, description) {
      const line = el('p', 'row');
      line.append(el('span', 'cmd', name), el('span', 'muted', description));
      return line;
    }

    /* ---------- Comandos ---------- */

    function openLink(name) {
      links.get(name).click();
      return el('p', 'muted', `abriendo ${name}...`);
    }

    const commands = new Map([
      ['help', () => [
        row('ls', 'lista los links'),
        row('open <nombre>', 'abre un link (o escribe solo el nombre)'),
        row('whoami', whoami.dataset.help || 'quién soy'),
        row('clear', 'limpia la salida'),
        row('help', 'muestra esta ayuda'),
      ]],
      ['ls', () => {
        const copy = linkList.cloneNode(true);
        copy.removeAttribute('id');
        return [copy];
      }],
      ['whoami', () => [whoami.content.cloneNode(true)]],
      ['open', (args) => {
        if (args.length === 0) return [el('p', 'error', 'uso: open <nombre>')];
        const name = args[0].toLowerCase();
        return links.has(name)
          ? [openLink(name)]
          : [el('p', 'error', `open: ${args[0]}: no existe. Prueba con ls`)];
      }],
      ['sudo', () => [el('p', 'error', 'permiso denegado: este incidente será reportado.')]],
    ]);

    // Un link con el mismo nombre que un comando solo se puede abrir con `open <nombre>`
    links.forEach((_, name) => {
      if (commands.has(name) || name === 'clear') console.warn(`data-cmd="${name}" choca con un comando; usa otro nombre.`);
    });

    function run(raw) {
      const [typed, ...args] = raw.split(/\s+/);
      const name = typed.toLowerCase();

      if (name === 'clear') {
        output.replaceChildren();
        return;
      }

      let result;
      if (commands.has(name)) result = commands.get(name)(args);
      else if (links.has(name)) result = [openLink(name)];
      else result = [el('p', 'error', `command not found: ${typed}`), el('p', 'muted', 'escribe help para ver los comandos')];

      entry(echo(raw), ...result);
    }

    /* ---------- Prompt e historial ---------- */

    const history = [];
    let historyIndex = 0;

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const raw = input.value.trim();
      input.value = '';
      if (raw) {
        history.push(raw);
        historyIndex = history.length;
        run(raw);
      }
      form.scrollIntoView({ block: 'nearest' });
    });

    input.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
      event.preventDefault();
      const step = event.key === 'ArrowUp' ? -1 : 1;
      historyIndex = Math.min(history.length, Math.max(0, historyIndex + step));
      input.value = history[historyIndex] || '';
    });

    function focusPrompt() {
      if (finePointer) input.focus({ preventScroll: true });
    }

    screen.addEventListener('click', (event) => {
      if (event.target.closest('a, input') || String(getSelection())) return;
      focusPrompt();
    });

    form.hidden = false;


    if (!animate) {
      focusPrompt();
      return;
    }

    const steps = Array.from(document.querySelectorAll('[data-boot]'));
    const typed = Array.from(document.querySelectorAll('[data-type]')).map((target) => {
      const text = target.textContent;
      target.textContent = '';
      return { target, text };
    });
    const cursor = el('span', 'cursor');
    cursor.setAttribute('aria-hidden', 'true');
    let finished = false;

    function finish() {
      if (finished) return;
      finished = true;
      document.removeEventListener('pointerdown', finish);
      document.removeEventListener('keydown', finish);
      typed.forEach(({ target, text }) => { target.textContent = text; });
      cursor.remove();
      document.documentElement.classList.remove('booting');
      focusPrompt();
    }

    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    async function boot() {
      for (const step of steps) {
        if (finished) return;
        step.classList.add('shown');
        const target = step.querySelector('[data-type]');
        if (target) {
          const { text } = typed.find((item) => item.target === target);
          target.after(cursor);
          for (let i = 1; i <= text.length; i++) {
            await wait(TYPE_MS);
            if (finished) return;
            target.textContent = text.slice(0, i);
          }
          await wait(PAUSE_MS);
          cursor.remove();
        } else {
          await wait(STEP_MS);
        }
      }
      finish();
    }

    document.addEventListener('pointerdown', finish);
    document.addEventListener('keydown', finish);
    boot();
  });
})();
