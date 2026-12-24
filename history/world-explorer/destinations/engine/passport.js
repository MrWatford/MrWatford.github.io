// Passport hook for destinations: remembers visited viewpoints (this browser only) and runs the short check.
import { esc, svg } from './hud.js?v=56';

export class DestinationPassport {
  constructor({ id, award, stage, quiz, count, passportHref }) {
    Object.assign(this, { id, award, stage, quiz, count, passportHref });
    this.key = 'mw-destination.' + id + '.v1';
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem(this.key) || '[]'); } catch (e) { }
    this.visited = new Set(Array.isArray(saved) ? saved.filter(n => Number.isInteger(n) && n >= 0 && n < count) : []);
    if (window.ExplorerRegistry && award) window.ExplorerRegistry.register([award]);
  }
  visit(i) {
    const had = this.visited.has(i); this.visited.add(i);
    try { localStorage.setItem(this.key, JSON.stringify([...this.visited])); } catch (e) { }
    return !had;
  }
  earned() { return !!(window.ExplorerPassport && this.award && window.ExplorerPassport.hasAward(this.award.id)); }
  openQuiz(onClose) {
    const qs = this.quiz; let step = 0, score = 0; const answers = [];
    const box = document.createElement('div'); box.className = 'dx-modal'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'dx-q-h');
    const prevFocus = document.activeElement;
    const close = () => { box.remove(); prevFocus && prevFocus.focus && prevFocus.focus(); onClose && onClose(); };
    const render = () => {
      if (step < qs.length) {
        const q = qs[step];
        box.innerHTML = `<div class="dx-modal-in"><button type="button" class="dx-x" aria-label="Close">${svg('close')}</button>
          <small class="dx-kick">Passport check · question ${step + 1} of ${qs.length}</small><h2 id="dx-q-h">${esc(q.q)}</h2>
          <div class="dx-choices">${q.c.map((c, i) => `<button type="button" class="dx-choice" data-i="${i}">${esc(c)}</button>`).join('')}</div>
          <p class="dx-why" aria-live="polite"></p><div class="dx-modal-foot"><button type="button" class="dx-btn" id="dx-qnext" hidden>${step === qs.length - 1 ? 'See my result' : 'Next question'} ${svg('next')}</button></div></div>`;
        box.querySelectorAll('.dx-choice').forEach(b => b.addEventListener('click', () => {
          const i = +b.dataset.i; const ok = i === q.a; if (ok) score++; answers.push(i);
          box.querySelectorAll('.dx-choice').forEach(x => { x.disabled = true; if (+x.dataset.i === q.a) x.classList.add('right'); });
          if (!ok) b.classList.add('wrong');
          box.querySelector('.dx-why').innerHTML = `<b>${ok ? 'Correct!' : 'Not quite.'}</b> ${esc(q.why)}`;
          const n = box.querySelector('#dx-qnext'); n.hidden = false; n.focus();
          n.addEventListener('click', () => { step++; render(); });
        }));
        box.querySelector('.dx-choice').focus();
      } else {
        const pass = score >= qs.length - 0 || score >= Math.ceil(qs.length * 0.66);
        let res = null;
        if (pass && window.ExplorerPassport && this.award) {
          res = window.ExplorerPassport.complete({ v: 1, dept: 'destination', activity: this.id, mission: 'viewpoints-check', difficulty: 'explorer',
            condition: 'Completed the field tasks and answered ' + score + ' of ' + qs.length + ' check questions', score, max: qs.length, awards: [this.award.id] });
        }
        const already = res && res.status === 'already';
        box.innerHTML = `<div class="dx-modal-in dx-result"><button type="button" class="dx-x" aria-label="Close">${svg('close')}</button>
          ${pass ? `<div class="dx-stamp" aria-hidden="true">${this.stampSVG()}</div>` : ''}
          <h2 id="dx-q-h">${pass ? (already ? 'Stamp already in your passport' : 'Stamp earned: ' + esc(this.award.title)) : 'Almost there'}</h2>
          <p>You answered <b>${score} of ${qs.length}</b> correctly. ${pass ? (res && !res.saved && res.status === 'earned' ? 'This browser could not save it, so it lasts until you close the page.' : '') : 'Get at least ' + Math.ceil(qs.length * 0.66) + ' right to earn the stamp. Revisit the viewpoint cards, then try again.'}</p>
          <div class="dx-modal-foot">${pass ? `<a class="dx-btn" href="${esc(this.passportHref)}">${svg('stamp')} Open my passport</a>` : `<button type="button" class="dx-btn" id="dx-again">Try again</button>`}
            <button type="button" class="dx-btn ghost" id="dx-done">Keep exploring</button></div></div>`;
        box.querySelector('#dx-again')?.addEventListener('click', () => { step = 0; score = 0; render(); });
        box.querySelector('#dx-done').addEventListener('click', close);
        (box.querySelector('#dx-again') || box.querySelector('#dx-done')).focus();
      }
      box.querySelector('.dx-x').addEventListener('click', close);
    };
    box.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); if (e.key === 'Tab') { const f = [...box.querySelectorAll('button:not([disabled]),a[href]')]; if (!f.length) return; const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } } });
    this.stage.appendChild(box); render();
  }
  stampSVG() {
    return `<svg viewBox="0 0 200 200"><g fill="none" stroke="#1f6b5a" stroke-width="4"><path d="M100 8l80 46v92l-80 46-80-46V54z"/><path d="M100 22l68 39v78l-68 39-68-39V61z" stroke-width="1.5"/></g>
      ${this.award.art || `<path d="M44 128l26-40 14 18 18-32 22 30 10-12 24 36z" fill="#1f6b5a" opacity=".85"/><path d="M58 128h84" stroke="#1f6b5a" stroke-width="3"/>
      <g fill="#1f6b5a" opacity=".9">${[0, 1, 2, 3, 4].map(i => `<rect x="${62 + i * 16}" y="${132 + (i % 2) * 2}" width="12" height="6"/>`).join('')}</g>`}
      <text x="100" y="62" text-anchor="middle" font-family="Georgia,serif" font-size="${this.award.title.length > 13 ? 12.5 : 16}" font-weight="700" fill="#1f6b5a" letter-spacing="${this.award.title.length > 13 ? 0.3 : 1}">${esc(this.award.title.toUpperCase())}</text>
      <text x="100" y="160" text-anchor="middle" font-family="Georgia,serif" font-size="9.5" fill="#1f6b5a" letter-spacing="1">${esc(this.award.place.toUpperCase())} · DESTINATIONS</text></svg>`;
  }
}
