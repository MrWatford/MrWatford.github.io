// Watches real game events and results, keeps lifetime totals, personal bests, rivalries and achievements.
import { ACH } from './data/achievements.js'; import { badgeURL } from './ui/dom.js';
export class Track {
  constructor(app) { this.app = app; } get d() { return this.app.save.d; }
  add(k, n = 1) { this.d.tot[k] = (this.d.tot[k] || 0) + n; } best(k, v) { if (v > (this.d.best[k] || 0)) { const had = this.d.best[k]; this.d.best[k] = v; (this.fresh ||= []).push(k); return had != null; } return false; }
  put(set, id) { const s = (this.d.seen[set] ||= {}); s[id] = (s[id] || 0) + 1; }
  value(a) { return a.src === 'set' ? Object.keys(this.d.seen[a.key] || {}).length : this.d[a.src][a.key] || 0; }
  mine(p, s) { return p && s.m.o.human && p === s.m.ctrl; }
  counts(s) { return !s.cfg.attract && !['practice', 'tutorial', 'drill'].includes(s.cfg.mode); }
  event(e, s) { if (!s.m.o.human && s.cfg.mode !== 'horse') return; const me = this.mine(e.p, s), sk = s.cfg.skill; s.duo ||= new Set();
    if (e.t === 'power' && me) { this.put('power', e.id); this.add('u_' + e.id); s.duo.add(e.id); if (s.duo.size === 2 && e.p.ath.powers.length === 2 && !s.duoDone) { s.duoDone = true; this.add('duo'); } this.check(); }
    if (e.t === 'slam' && me) { this.put('trick', e.trick); this.check(); } if (sk) return;
    if (e.t === 'score' && me) { if (e.clean && e.kind !== 'dunk' && e.kind !== 'alley' && e.kind !== 'ft') this.add('swish'); if (e.buzzer) this.add('buzzer'); if (e.fx) this.add('k_' + e.fx); if (e.dbl) this.add('k_double'); this.check(); }
    if (e.t === 'block' && me) { if (e.dunk) this.add('dunkblk'); if (e.p.mods.superblock) this.add('k_superblock'); this.check(); } if (e.t === 'steal' && me && e.pick) { this.add('pick'); this.check(); } }
  match(r, s) { const d = this.d; this.fresh = []; if (s.cfg.mode !== 'tutorial') this.put('mode', s.cfg.mode); this.put('court', s.cfg.court); const p = s.m.players.find(q => q.team === 0 && q.i === 0); this.put('athlete', p.ath.id);
    if (r.skill) { if (r.skill === '3pt') this.best('tp', r.points); if (r.skill === 'dunk') this.best('dunkc', r.points); if (r.skill === 'horse' && r.win) this.add('w_horse'); if (r.skill === 'drill') { this.put('drill', r.drill); this.best('drill_' + r.drill, r.points); this.best('stars', r.stars); } if (r.win && ['3pt', 'dunk'].includes(r.skill)) this.add('w_' + r.skill); if (r.skill === 'tutorial') d.tut = true; }
    else if (this.counts(s)) { const T = s.m.players.filter(q => q.team === 0).map(q => q.st), sum = k => T.reduce((a, q) => a + q[k], 0); this.add('games'); if (r.win) { this.add('wins'); this.add('lv_' + (r.level ?? 1)); this.d.tot.row = (d.tot.row || 0) + 1; this.best('row', d.tot.row); this.best('margin', r.score[0] - r.score[1]); if (sum('foul') === 0) this.add('cleanwin'); if (r.score[1] <= 12 && s.cfg.time >= 120) this.add('shutdown'); if (r.ot) this.add('otwins'); } else d.tot.row = 0;
      for (const [k, q] of [['pts', 'pts'], ['fgm', 'fgm'], ['fga', 'fga'], ['threes', 'tpm'], ['tpa', 'tpa'], ['dunk', 'dunk'], ['alley', 'alley'], ['blk', 'blk'], ['stl', 'stl'], ['reb', 'reb'], ['oreb', 'oreb'], ['ast', 'ast'], ['pow', 'pow'], ['exc', 'exc'], ['cross', 'cross'], ['layup', 'layup']]) { const v = sum(q); this.add(k, v); if (['pts', 'threes', 'blk', 'stl', 'reb', 'ast', 'pow', 'dunk'].includes(k)) this.best(k, v); } this.best('streak', Math.max(...T.map(q => q.best))); const fga = sum('fga'); if (fga >= 8) this.best('fgpct', Math.round(sum('fgm') / fga * 100));
      if (r.win && s.m.o.size > 1 && s.cfg.chem >= 3) this.add('chem'); const id = s.cfg.oppId || (s.cfg.teams[1].id); if (id) { const v = (d.rivals[id] ||= { w: 0, l: 0, last: '' }); r.win ? v.w++ : r.tie ? 0 : v.l++; v.last = `${r.score[0]}-${r.score[1]}`; v.name = s.cfg.teams[1].name; this.best('rival', v.w); } }
    r.records = [...this.fresh]; this.check(); this.app.save.put(); }
  check() { const d = this.d; for (const a of ACH) if (!d.ach[a.id] && this.value(a) >= a.goal) { d.ach[a.id] = Date.now(); this.app.hud.note(badgeURL(), a.name, a.text); this.app.sound.play('badge'); this.app.save.put(); } }
  trophy(kind, name, detail = '') { this.d.trophies.unshift({ kind, name, detail, at: Date.now() }); this.d.trophies.length = Math.min(60, this.d.trophies.length); this.app.save.put(); }
}
