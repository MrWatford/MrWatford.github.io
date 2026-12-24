// Paints an equirectangular overlay (political colours, highlights) onto a canvas.
// The 3D globe wraps it around the Earth; the 2D map draws it flat.
const POLITICAL = ['#e2c06e', '#9fc98a', '#e9a27a', '#8db6dc', '#d494aa', '#b39fd6', '#7fc3b0', '#d3bd8f'];

export function makeOverlayCanvas(width) {
  const c = document.createElement('canvas'); c.width = width; c.height = width / 2; return c;
}
function trace(ctx, ring, W, H) {
  for (let i = 0; i < ring.length; i += 2) {
    const x = (ring[i] + 180) / 360 * W, y = (90 - ring[i + 1]) / 180 * H;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
}
function pathCountry(ctx, c, W, H) {
  ctx.beginPath();
  for (const poly of c.p) for (const ring of poly) trace(ctx, ring, W, H);
}
/**
 * state: { countries, layer: 'satellite'|'political', selected, compare, marks: Map(id -> 'good'|'try'|'reveal'), dimOthers: Set|null }
 */
export function drawOverlay(canvas, state) {
  const ctx = canvas.getContext('2d'), W = canvas.width, H = canvas.height, s = W / 4096;
  ctx.clearRect(0, 0, W, H);
  if (state.layer === 'political') {
    ctx.fillStyle = 'rgba(14,38,66,0.55)'; ctx.fillRect(0, 0, W, H);   // deepen the oceans so land colours read clearly
    for (const c of state.countries) {
      pathCountry(ctx, c, W, H);
      ctx.fillStyle = POLITICAL[(c.mc || 1) % POLITICAL.length];
      ctx.globalAlpha = c.type === 'Disputed' ? 0.5 : 0.88; ctx.fill('evenodd');
    }
    ctx.globalAlpha = 1;
    if (state.disputeHatch) for (const c of state.countries) if (c.type === 'Disputed' || c.note) hatch(ctx, c, W, H, s);
  }
  if (state.physical) { ctx.globalAlpha = 1; ctx.filter = 'saturate(1.45) contrast(1.12) brightness(0.9)'; ctx.drawImage(state.physical, 0, 0, W, H); ctx.filter = 'none'; }
  const t = state.theme;
  if (t && t.image) { ctx.globalAlpha = t.alpha; ctx.imageSmoothingEnabled = !!t.smooth; ctx.drawImage(t.image, 0, 0, W, H); ctx.imageSmoothingEnabled = true; ctx.globalAlpha = 1; }
  if (t && t.fills) { ctx.globalAlpha = t.alpha; for (const c of state.countries) { const col = t.fills.get(c.id); if (!col) continue; pathCountry(ctx, c, W, H); ctx.fillStyle = col; ctx.fill('evenodd'); } ctx.globalAlpha = 1; }
  if (t && t.zones) {
    for (const z of t.zones) { ctx.beginPath(); for (const ring of z.r) trace(ctx, ring, W, H); if (z.o) { ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.globalAlpha = 1; ctx.fill('evenodd'); ctx.restore(); } ctx.globalAlpha = t.alpha; ctx.fillStyle = z.color; ctx.fill('evenodd'); ctx.globalAlpha = 0.7; ctx.strokeStyle = 'rgba(40,30,10,.8)'; ctx.lineWidth = 0.8 * s; ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  if (state.lakes) { ctx.fillStyle = state.layer === 'political' ? '#6f9cc9' : 'rgba(40,95,150,0.85)'; ctx.beginPath(); for (const r of state.lakes) trace(ctx, r, W, H); ctx.fill('evenodd'); }
  if (state.heritage) {
    for (const x of state.heritage) {
      const X = (x.lon + 180) / 360 * W, Y = (90 - x.lat) / 180 * H;
      ctx.beginPath(); ctx.arc(X, Y, 3.2 * s, 0, 7); ctx.fillStyle = x.c === 'N' ? '#7fe0a8' : x.c === 'C/N' ? '#9fd4ff' : '#ffd770'; ctx.fill();
      ctx.lineWidth = 1.1 * s; ctx.strokeStyle = 'rgba(30,20,5,.9)'; ctx.stroke();
    }
  }
  if (state.history) for (const x of state.history) {   // small diamonds: places with a History Explorer page
    const X = (x.lon + 180) / 360 * W, Y = (90 - x.lat) / 180 * H, r = 6 * s; ctx.beginPath(); ctx.moveTo(X, Y - r); const rx = r / Math.max(0.3, Math.cos(x.lat * Math.PI / 180)); ctx.lineTo(X + rx, Y); ctx.lineTo(X, Y + r); ctx.lineTo(X - rx, Y); ctx.closePath();
    ctx.fillStyle = '#f0a24a'; ctx.fill(); ctx.lineWidth = 1.6 * s; ctx.strokeStyle = 'rgba(30,14,2,.95)'; ctx.stroke();
  }
  if (state.expeditions) {
    const X = lon => (lon + 180) / 360 * W, Y = lat => (90 - lat) / 180 * H;
    for (const e of state.expeditions.expeditions) {
      const dim = state.expeditions.focus && state.expeditions.focus !== e.id;
      const line = (width, color, dash) => { for (const off of [-W, 0, W]) { ctx.beginPath(); let prev = null;
        for (const p of e.path) { let x = X(p.lon) + off; if (prev !== null) { while (x - prev > W / 2) x -= W; while (prev - x > W / 2) x += W; } if (prev === null) ctx.moveTo(x, Y(p.lat)); else ctx.lineTo(x, Y(p.lat)); prev = x; }
        ctx.setLineDash(dash); ctx.lineWidth = width; ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); } ctx.setLineDash([]); };
      ctx.globalAlpha = dim ? 0.18 : 1;
      line(11 * s, 'rgba(10,15,20,.6)', []); line(5.5 * s, e.color, [18 * s, 9 * s]);
      for (const p of e.stops) { if (p.via) continue; ctx.beginPath(); ctx.arc(X(p.lon), Y(p.lat), 8 * s, 0, 7); ctx.fillStyle = e.color; ctx.fill(); ctx.lineWidth = 2.5 * s; ctx.strokeStyle = 'rgba(15,12,5,.95)'; ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
  }
  if (state.focusSet) { // challenge mode: gently dim countries that are not part of the round
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    for (const c of state.countries) if (!state.focusSet.has(c.id)) { pathCountry(ctx, c, W, H); ctx.fill('evenodd'); }
  }
  const mark = (c, fill, stroke, lw) => {
    pathCountry(ctx, c, W, H); ctx.fillStyle = fill; ctx.fill('evenodd');
    ctx.lineJoin = 'round'; ctx.strokeStyle = stroke; ctx.lineWidth = lw * s; ctx.stroke();
  };
  if (state.marks) for (const [id, kind] of state.marks) {
    const c = state.byId.get(id); if (!c) continue;
    if (kind === 'good') mark(c, 'rgba(80,190,120,0.42)', 'rgba(170,255,200,0.95)', 3);
    else if (kind === 'try') mark(c, 'rgba(230,120,70,0.30)', 'rgba(255,190,150,0.9)', 2.5);
    else if (kind === 'reveal') mark(c, 'rgba(255,210,90,0.30)', 'rgba(255,230,150,1)', 3);
    else if (kind === 'hint') mark(c, 'rgba(120,180,255,0.28)', 'rgba(190,220,255,0.95)', 2.5);
  }
  if (state.compare) mark(state.compare, 'rgba(120,200,255,0.25)', 'rgba(150,215,255,1)', 4);
  if (state.selected) { // soft inner glow + light tint, like a highlighted map region
    const c = state.selected;
    ctx.save(); pathCountry(ctx, c, W, H); ctx.clip('evenodd');
    ctx.fillStyle = 'rgba(255,205,90,0.07)'; ctx.fill('evenodd');
    ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(255,200,80,0.22)'; ctx.lineWidth = 6 * s; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,214,110,0.45)'; ctx.lineWidth = 2.5 * s; ctx.stroke();
    ctx.restore();
    pathCountry(ctx, c, W, H); ctx.strokeStyle = 'rgba(255,222,130,1)'; ctx.lineWidth = 1.2 * s; ctx.stroke();
  }
}
function hatch(ctx, c, W, H, s) {
  ctx.save(); pathCountry(ctx, c, W, H); ctx.clip('evenodd');
  ctx.strokeStyle = 'rgba(60,50,30,0.55)'; ctx.lineWidth = 1.2 * s;
  const [x0, , x1] = c.bb, y0 = c.bb[3], y1 = c.bb[1];
  const X0 = (x0 + 180) / 360 * W, X1 = (x1 + 180) / 360 * W, Y0 = (90 - y0) / 180 * H, Y1 = (90 - y1) / 180 * H;
  ctx.beginPath();
  for (let x = X0 - (Y1 - Y0); x < X1; x += 6 * s) { ctx.moveTo(x, Y1); ctx.lineTo(x + (Y1 - Y0), Y0); }
  ctx.stroke(); ctx.restore();
}
