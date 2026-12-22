import { readFileSync } from "node:fs";
export const loadFont = (file) => {
  const b = readFileSync(file);
  const T = {};
  for (let i = 0; i < b.readUInt16BE(4); i++) { const o = 12 + i * 16; T[b.toString("latin1", o, o + 4)] = b.readUInt32BE(o + 8); }
  const upm = b.readUInt16BE(T.head + 18), long = b.readInt16BE(T.head + 50), nh = b.readUInt16BE(T.hhea + 34);
  let sub = 0;
  for (let i = 0; i < b.readUInt16BE(T.cmap + 2); i++) { const o = T.cmap + b.readUInt32BE(T.cmap + 8 + i * 8); const f = b.readUInt16BE(o); if (f === 4) sub = o; }
  const gid = (c) => {
    const n = b.readUInt16BE(sub + 6) / 2;
    for (let i = 0; i < n; i++) {
      if (c > b.readUInt16BE(sub + 14 + i * 2)) continue;
      const s = b.readUInt16BE(sub + 16 + n * 2 + i * 2); if (c < s) return 0;
      const d = b.readUInt16BE(sub + 16 + n * 4 + i * 2), ro = sub + 16 + n * 6 + i * 2, r = b.readUInt16BE(ro);
      if (!r) return (c + d) & 65535;
      const g = b.readUInt16BE(ro + r + (c - s) * 2); return g ? (g + d) & 65535 : 0;
    }
    return 0;
  };
  const loca = (g) => long ? b.readUInt32BE(T.loca + g * 4) : b.readUInt16BE(T.loca + g * 2) * 2;
  const contours = (g) => {
    const st = loca(g); if (st === loca(g + 1)) return [];
    let p = T.glyf + st; const nc = b.readInt16BE(p); p += 10;
    if (nc < 0) {
      const out = []; let fl;
      do {
        fl = b.readUInt16BE(p); const gi = b.readUInt16BE(p + 2); p += 4; let dx, dy, a = 1, d = 1, bb = 0, c = 0;
        if (fl & 1) { dx = b.readInt16BE(p); dy = b.readInt16BE(p + 2); p += 4; } else { dx = b.readInt8(p); dy = b.readInt8(p + 1); p += 2; }
        const f2 = () => { const v = b.readInt16BE(p) / 16384; p += 2; return v; };
        if (fl & 8) a = d = f2(); else if (fl & 64) { a = f2(); d = f2(); } else if (fl & 128) { a = f2(); bb = f2(); c = f2(); d = f2(); }
        for (const k of contours(gi)) out.push(k.map((q) => ({ x: a * q.x + c * q.y + dx, y: bb * q.x + d * q.y + dy, on: q.on })));
      } while (fl & 32);
      return out;
    }
    const ends = Array.from({ length: nc }, (_, i) => b.readUInt16BE(p + i * 2)); p += nc * 2; p += 2 + b.readUInt16BE(p);
    const n = ends[nc - 1] + 1, F = [];
    while (F.length < n) { const f = b[p++]; F.push(f); if (f & 8) { let r = b[p++]; while (r--) F.push(f); } }
    const ax = (s, m) => { let v = 0; return F.map((f) => { if (f & s) v += f & m ? b[p++] : -b[p++]; else if (!(f & m)) { v += b.readInt16BE(p); p += 2; } return v; }); };
    const X = ax(2, 16), Y = ax(4, 32); let s = 0;
    return ends.map((e) => { const k = []; for (let i = s; i <= e; i++) k.push({ x: X[i], y: Y[i], on: F[i] & 1 }); s = e + 1; return k; });
  };
  const adv = (g) => b.readUInt16BE(T.hmtx + Math.min(g, nh - 1) * 4);
  const glyph = (ch, x, y, size) => {
    const g = gid(ch.codePointAt(0)), k = size / upm, r = (v) => Math.round(v * 10) / 10; let d = ""; const polys = [];
    for (const c of contours(g)) {
      const q = []; c.forEach((a, i) => { q.push(a); const m = c[(i + 1) % c.length]; if (!a.on && !m.on) q.push({ x: (a.x + m.x) / 2, y: (a.y + m.y) / 2, on: 1 }); });
      while (!q[0].on) q.push(q.shift());
      const P = q.map((a) => [x + a.x * k, y - a.y * k, a.on]); d += `M${r(P[0][0])} ${r(P[0][1])}`; const poly = [[P[0][0], P[0][1]]];
      for (let i = 1; i <= P.length; i++) {
        const a = P[i % P.length];
        if (a[2]) { if (i < P.length) d += `L${r(a[0])} ${r(a[1])}`; poly.push([a[0], a[1]]); }
        else { const e = P[(i + 1) % P.length], s = poly.at(-1); d += `Q${r(a[0])} ${r(a[1])} ${r(e[0])} ${r(e[1])}`; for (let t = 1; t <= 6; t++) { const u = t / 6, v = 1 - u; poly.push([v * v * s[0] + 2 * u * v * a[0] + u * u * e[0], v * v * s[1] + 2 * u * v * a[1] + u * u * e[1]]); } i++; }
      }
      d += "Z"; polys.push(poly);
    }
    return { d, polys, w: adv(g) * k };
  };
  const line = (s, x, y, size, track = 0) => { const out = []; for (const ch of s) { const g = glyph(ch, x, y, size); if (g.d) out.push({ ch, ...g, x }); x += g.w + track; } return { glyphs: out, end: x - track }; };
  const path = (s, x, y, size, fill, track = 0, anchor = 0) => { const w = line(s, 0, 0, size, track).end; return `<path fill="${fill}" d="${line(s, x - w * anchor, y, size, track).glyphs.map((g) => g.d).join("")}"/>`; };
  return { line, path };
};
