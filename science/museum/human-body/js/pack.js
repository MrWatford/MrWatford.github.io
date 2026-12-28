// Reads the small model files made by tools/human-body/build.mjs.
export async function loadPack(url) {
  const r = await fetch(url); if (!r.ok) throw Error('Could not load ' + url); let b = new Uint8Array(await r.arrayBuffer());
  if (b[0] === 31 && b[1] === 139) b = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const hl = new DataView(b.buffer).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + hl))), { nv, ni, min, scale } = h, position = new Float32Array(nv * 3), index = new Uint32Array(ni), parts = []; let o = 4 + hl;
  const ch = [0, 1, 2].map(() => { const at = o; o += nv * 2; return at; }), io = o; let v = 0, t = 0;
  for (const [id, side, vn, tn] of h.parts) { const last = [0, 0, 0]; for (let i = v; i < v + vn; i++) for (let c = 0; c < 3; c++) { const z = b[ch[c] + i] | b[ch[c] + nv + i] << 8; last[c] = last[c] + ((z >> 1) ^ -(z & 1)) & 65535; position[i * 3 + c] = min[c] + last[c] * scale; } let hi = 0; for (let i = t; i < t + tn; i++) { const k = hi - (b[io + i] | b[io + ni + i] << 8); index[i] = v + k; if (k === hi) hi++; } parts.push({ id, side, v0: v, vn, t0: t, tn }); v += vn; t += tn; }
  return { position, index, parts };
}
