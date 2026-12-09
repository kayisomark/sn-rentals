/* S & N Rentals · a small PDF writer (no libraries). A4 pages, Helvetica text, shapes, QR codes and the logo.
   Coordinates are in points from the TOP-LEFT corner of the page (A4 = 595 x 842). */
(function () {
  'use strict';
  const PW = 595.28, PH = 841.89;
  const HV = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015,
    667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333,
    556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584];
  const HB = [278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975,
    722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333,
    556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584];
  // characters outside plain ASCII -> WinAnsi code, [regular width, bold width]
  const SPEC = { '•': [0x95, 350, 350], '–': [0x96, 556, 556], '—': [0x97, 1000, 1000], '·': [0xb7, 278, 278], '’': [0x92, 222, 278], '‘': [0x91, 222, 278], '“': [0x93, 333, 500], '”': [0x94, 333, 500], '×': [0xd7, 584, 584], '©': [0xa9, 737, 737], 'é': [0xe9, 556, 556], '−': [0x2d, 333, 333], '…': [0x85, 1000, 1000], '→': [0xbb, 556, 556], '✓': [0x76, 500, 556] };
  function enc(s) { let o = ''; for (const ch of String(s == null ? '' : s)) { const c = ch.charCodeAt(0); if (c >= 32 && c < 127) o += ch; else if (SPEC[ch]) o += String.fromCharCode(SPEC[ch][0]); else if (ch === '\t') o += ' '; else if (c >= 160 && c < 256) o += ch; else o += '?'; } return o; }
  function cw(ch, bold) { const c = ch.charCodeAt(0); if (c >= 32 && c < 127) return (bold ? HB : HV)[c - 32]; for (const k in SPEC) if (SPEC[k][0] === c) return SPEC[k][bold ? 2 : 1]; return 556; }
  function width(s, size, bold) { let w = 0; for (const ch of enc(s)) w += cw(ch, bold); return w * size / 1000; }
  const num = (v) => (Math.round(v * 100) / 100).toString();
  function rgb(hex) { const h = String(hex || '#000').replace('#', ''); const f = h.length === 3 ? h.split('').map((x) => x + x).join('') : h; return [0, 2, 4].map((i) => num(parseInt(f.substr(i, 2), 16) / 255)).join(' '); }
  const esc = (s) => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  const K = 0.5523;

  function doc(opts) {
    opts = opts || {};
    const pages = []; let ops = null;
    const D = {
      W: PW, H: PH, mt: opts.top || 56, mb: opts.bottom || 60, ml: opts.left || 48, mr: opts.right || 48, title: opts.title || 'Document', onNewPage: null, footer: null,
      page() { ops = []; pages.push(ops); if (D.onNewPage) D.onNewPage(D, pages.length); return D; },
      get count() { return pages.length; },
      raw(s) { ops.push(s); },
      width, enc,
      text(str, x, y, o) {
        o = o || {}; const size = o.size || 10, bold = !!o.bold; const s = enc(str); let tx = x;
        if (o.align === 'center') tx = x - width(str, size, bold) / 2; else if (o.align === 'right') tx = x - width(str, size, bold);
        ops.push(`BT /${bold ? 'F2' : 'F1'} ${num(size)} Tf ${rgb(o.color || '#0b1d22')} rg ${num(tx)} ${num(PH - y)} Td (${esc(s)}) Tj ET`);
        return D;
      },
      wrap(str, maxW, size, bold) {
        const out = [];
        String(str == null ? '' : str).split('\n').forEach((para) => {
          const words = para.split(/\s+/).filter(Boolean); let line = '';
          if (!words.length) { out.push(''); return; }
          words.forEach((w) => { const t = line ? line + ' ' + w : w; if (width(t, size, bold) <= maxW || !line) line = t; else { out.push(line); line = w; } });
          out.push(line);
        });
        return out;
      },
      /* a paragraph; breaks onto a new page when needed. Returns the y below it. */
      para(str, x, y, w, o) {
        o = o || {}; const size = o.size || 10, lh = o.lh || size * 1.38;
        D.wrap(str, w, size, o.bold).forEach((ln) => { y = D.ensure(y, lh); D.text(ln, x, y + size, o); y += lh; });
        return y;
      },
      ensure(y, h) { if (y + h > PH - D.mb) { D.page(); return D.mt; } return y; },
      rect(x, y, w, h, o) {
        o = o || {}; const r = Math.min(o.r || 0, w / 2, h / 2); const yb = PH - y - h; let p;
        if (!r) p = `${num(x)} ${num(yb)} ${num(w)} ${num(h)} re`;
        else { const k = r * K; p = `${num(x + r)} ${num(yb)} m ${num(x + w - r)} ${num(yb)} l ${num(x + w - r + k)} ${num(yb)} ${num(x + w)} ${num(yb + r - k)} ${num(x + w)} ${num(yb + r)} c ${num(x + w)} ${num(yb + h - r)} l ${num(x + w)} ${num(yb + h - r + k)} ${num(x + w - r + k)} ${num(yb + h)} ${num(x + w - r)} ${num(yb + h)} c ${num(x + r)} ${num(yb + h)} l ${num(x + r - k)} ${num(yb + h)} ${num(x)} ${num(yb + h - r + k)} ${num(x)} ${num(yb + h - r)} c ${num(x)} ${num(yb + r)} l ${num(x)} ${num(yb + r - k)} ${num(x + r - k)} ${num(yb)} ${num(x + r)} ${num(yb)} c h`; }
        ops.push(`q ${o.fill ? rgb(o.fill) + ' rg ' : ''}${o.stroke ? rgb(o.stroke) + ' RG ' + num(o.lw || 1) + ' w ' : ''}${o.dash ? '[' + o.dash.join(' ') + '] 0 d ' : ''}${p} ${o.fill && o.stroke ? 'B' : o.fill ? 'f' : 'S'} Q`);
        return D;
      },
      line(x1, y1, x2, y2, o) { o = o || {}; ops.push(`q ${rgb(o.color || '#dbe5e3')} RG ${num(o.lw || 1)} w ${o.cap ? '1 J ' : ''}${o.dash ? '[' + o.dash.join(' ') + '] 0 d ' : ''}${num(x1)} ${num(PH - y1)} m ${num(x2)} ${num(PH - y2)} l S Q`); return D; },
      circle(cx, cy, r, o) {
        o = o || {}; const y = PH - cy, k = r * K;
        const p = `${num(cx + r)} ${num(y)} m ${num(cx + r)} ${num(y + k)} ${num(cx + k)} ${num(y + r)} ${num(cx)} ${num(y + r)} c ${num(cx - k)} ${num(y + r)} ${num(cx - r)} ${num(y + k)} ${num(cx - r)} ${num(y)} c ${num(cx - r)} ${num(y - k)} ${num(cx - k)} ${num(y - r)} ${num(cx)} ${num(y - r)} c ${num(cx + k)} ${num(y - r)} ${num(cx + r)} ${num(y - k)} ${num(cx + r)} ${num(y)} c h`;
        ops.push(`q ${o.fill ? rgb(o.fill) + ' rg ' : ''}${o.stroke ? rgb(o.stroke) + ' RG ' + num(o.lw || 1) + ' w ' : ''}${p} ${o.fill && o.stroke ? 'B' : o.fill ? 'f' : 'S'} Q`);
        return D;
      },
      /* arc stroke for ring gauges: from angle a0 to a1 (radians, 0 = 12 o'clock, clockwise) */
      arc(cx, cy, r, a0, a1, o) {
        o = o || {}; const seg = Math.max(1, Math.ceil(Math.abs(a1 - a0) / (Math.PI / 2))); const da = (a1 - a0) / seg; let p = '';
        const pt = (a) => [cx + r * Math.sin(a), PH - (cy - r * Math.cos(a))];
        for (let i = 0; i < seg; i++) { const s = a0 + da * i, e = s + da, kk = 4 / 3 * Math.tan(da / 4) * r; const [x0, y0] = pt(s), [x3, y3] = pt(e);
          const x1 = x0 + kk * Math.cos(s), y1 = y0 - kk * Math.sin(s), x2 = x3 - kk * Math.cos(e), y2 = y3 + kk * Math.sin(e);
          if (!i) p += `${num(x0)} ${num(y0)} m `; p += `${num(x1)} ${num(y1)} ${num(x2)} ${num(y2)} ${num(x3)} ${num(y3)} c `; }
        ops.push(`q ${rgb(o.color || '#0f766e')} RG ${num(o.lw || 6)} w ${o.round === false ? '' : '1 J '}${p}S Q`);
        return D;
      },
      poly(pts, o) {
        o = o || {}; let p = ''; pts.forEach((q, i) => (p += `${num(q[0])} ${num(PH - q[1])} ${i ? 'l' : 'm'} `)); if (o.close) p += 'h ';
        ops.push(`q ${o.fill ? rgb(o.fill) + ' rg ' : ''}${o.stroke ? rgb(o.stroke) + ' RG ' + num(o.lw || 1) + ' w ' : ''}${o.round ? '1 J 1 j ' : ''}${p}${o.fill && o.stroke ? 'B' : o.fill ? 'f' : 'S'} Q`);
        return D;
      },
      /* tick mark in a box */
      tick(x, y, s, color) { return D.poly([[x + s * .18, y + s * .55], [x + s * .42, y + s * .78], [x + s * .84, y + s * .25]], { stroke: color || '#16a34a', lw: s * .16, round: true }); },
      qr(text, x, y, size, color) {
        if (!window.LCQR || !window.LCQR.matrix) return D;
        const m = window.LCQR.matrix(text); const n = m.n, b = 2, u = size / (n + b * 2); let p = '';
        D.rect(x, y, size, size, { fill: '#ffffff' });
        for (let r = 0; r < n; r++) { let c = 0; while (c < n) { if (m.dark(r, c)) { let e = c; while (e + 1 < n && m.dark(r, e + 1)) e++; p += `${num(x + (c + b) * u)} ${num(PH - y - (r + b + 1) * u)} ${num((e - c + 1) * u + .02)} ${num(u + .02)} re `; c = e + 1; } else c++; } }
        ops.push(`q ${rgb(color || '#062b2e')} rg ${p}f Q`);
        return D;
      },
      logo(x, y, s) {
        const k = s / 64, X = (v) => x + v * k, Y = (v) => y + v * k;
        D.circle(X(32), Y(32), 31 * k, { fill: '#062b2e' });
        D.circle(X(32), Y(32), 27.5 * k, { stroke: '#84cc16', lw: 2 * k });
        D.rect(X(39), Y(16), 5 * k, 9 * k, { fill: '#f2701d', r: 1 * k });
        D.poly([[X(13), Y(31)], [X(32), Y(15.5)], [X(51), Y(31)]], { stroke: '#84cc16', lw: 4.6 * k, round: true });
        D.text('S&N', X(32), Y(47.5), { size: 15 * k, bold: true, color: '#ffffff', align: 'center' });
        D.rect(X(24), Y(51), 16 * k, 2.6 * k, { fill: '#f2701d', r: 1.3 * k });
        return D;
      },
      out() {
        if (D.footer) pages.forEach((p, i) => { ops = p; D.footer(D, i + 1, pages.length); });
        const objs = []; const add = (s) => { objs.push(s); return objs.length; };
        add('<< /Type /Catalog /Pages 2 0 R >>'); add('PAGES');
        add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
        add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
        const kids = [];
        pages.forEach((p) => { const body = p.join('\n'); const c = add(`<< /Length ${body.length} >>\nstream\n${body}\nendstream`); kids.push(add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${c} 0 R >>`)); });
        objs[1] = `<< /Type /Pages /Kids [${kids.map((k) => k + ' 0 R').join(' ')}] /Count ${kids.length} >>`;
        const info = add(`<< /Title (${esc(enc(D.title))}) /Producer (S & N Rentals) /CreationDate (D:${new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14)}) >>`);
        let s = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'; const off = [];
        objs.forEach((o, i) => { off.push(s.length); s += `${i + 1} 0 obj\n${o}\nendobj\n`; });
        const x = s.length; s += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + off.map((o) => String(o).padStart(10, '0') + ' 00000 n \n').join('');
        s += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R /Info ${info} 0 R >>\nstartxref\n${x}\n%%EOF`;
        const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i) & 255;
        return u;
      },
      blob() { return new Blob([D.out()], { type: 'application/pdf' }); },
    };
    return D;
  }
  window.SNPDF = { doc, width, W: PW, H: PH };
})();
