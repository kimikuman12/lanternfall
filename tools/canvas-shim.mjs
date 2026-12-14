// A Canvas2D-subset software rasterizer in Node standard library only.
// It exists so the game's own painting code (game/src/scene.js, ui.js,
// shots.js) can render screenshots headlessly, exactly as it draws in the
// browser: gradients, bezier paths, alpha, transforms and fillText.
// Supersampled 2x, then box-downsampled, for clean edges.

import { GLYPHS, glyphAdvance, textWidth } from './stroke-font.mjs';

const NAMED = {
  white: [255, 255, 255, 1], black: [0, 0, 0, 1], transparent: [0, 0, 0, 0],
  red: [255, 0, 0, 1], gold: [255, 215, 0, 1],
};

export function parseColor(str) {
  if (Array.isArray(str)) return str;
  const s = String(str).trim().toLowerCase();
  if (NAMED[s]) return NAMED[s];
  if (s.startsWith('#')) {
    const hex = s.slice(1);
    if (hex.length === 3) return [...hex].map((c) => parseInt(c + c, 16)).concat(1);
    return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16))
      .concat(hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1);
  }
  const nums = s.match(/-?\d*\.?\d+/g)?.map(Number) || [0, 0, 0];
  if (s.startsWith('hsl')) {
    const [h, sat, lig] = [nums[0] % 360, nums[1] / 100, nums[2] / 100];
    const a = nums.length > 3 ? nums[3] : 1;
    const c = (1 - Math.abs(2 * lig - 1)) * sat;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = lig - c / 2;
    const seg = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(h / 60) % 6];
    return [...seg.map((v) => Math.round((v + m) * 255)), a];
  }
  return [nums[0], nums[1], nums[2], nums.length > 3 ? nums[3] : 1];
}

class Gradient {
  constructor(kind, coords) {
    this.kind = kind;
    this.coords = coords;
    this.stops = [];
  }
  addColorStop(at, color) {
    this.stops.push([at, parseColor(color)]);
    this.stops.sort((a, b) => a[0] - b[0]);
  }
  colorAt(t) {
    const stops = this.stops;
    if (!stops.length) return [0, 0, 0, 1];
    if (t <= stops[0][0]) return stops[0][1];
    if (t >= stops[stops.length - 1][0]) return stops[stops.length - 1][1];
    for (let i = 1; i < stops.length; i++) {
      if (t <= stops[i][0]) {
        const [t0, c0] = stops[i - 1];
        const [t1, c1] = stops[i];
        const f = (t - t0) / Math.max(1e-9, t1 - t0);
        return c0.map((v, k) => v + (c1[k] - v) * f);
      }
    }
    return stops[stops.length - 1][1];
  }
}

function multiply(m, n) {
  return [
    m[0] * n[0] + m[2] * n[1],
    m[1] * n[0] + m[3] * n[1],
    m[0] * n[2] + m[2] * n[3],
    m[1] * n[2] + m[3] * n[3],
    m[0] * n[4] + m[2] * n[5] + m[4],
    m[1] * n[4] + m[3] * n[5] + m[5],
  ];
}

export class RasterContext {
  constructor(width, height, scale = 2) {
    this.width = width;
    this.height = height;
    this.ss = scale;
    this.pw = width * scale;
    this.ph = height * scale;
    this.pixels = new Uint8ClampedArray(this.pw * this.ph * 4);
    for (let i = 3; i < this.pixels.length; i += 4) this.pixels[i] = 255;
    this.state = {
      m: [scale, 0, 0, scale, 0, 0],
      fillStyle: '#000', strokeStyle: '#000', lineWidth: 1,
      globalAlpha: 1, lineCap: 'butt', lineJoin: 'miter',
      font: '10px sans-serif', textAlign: 'left', textBaseline: 'alphabetic',
      shadowColor: 'transparent', shadowBlur: 0,
    };
    this.stack = [];
    this.path = [];       // subpaths: {pts: [[x,y]...], closed}
    this.current = null;
  }

  save() { this.stack.push({ ...this.state, m: [...this.state.m] }); }
  restore() { if (this.stack.length) this.state = this.stack.pop(); }
  translate(x, y) { this.state.m = multiply(this.state.m, [1, 0, 0, 1, x, y]); }
  rotate(a) {
    const c = Math.cos(a), s = Math.sin(a);
    this.state.m = multiply(this.state.m, [c, s, -s, c, 0, 0]);
  }
  scale(x, y) { this.state.m = multiply(this.state.m, [x, 0, 0, y, 0, 0]); }

  set fillStyle(v) { this.state.fillStyle = v; }
  get fillStyle() { return this.state.fillStyle; }
  set strokeStyle(v) { this.state.strokeStyle = v; }
  get strokeStyle() { return this.state.strokeStyle; }
  set lineWidth(v) { this.state.lineWidth = v; }
  get lineWidth() { return this.state.lineWidth; }
  set globalAlpha(v) { this.state.globalAlpha = v; }
  get globalAlpha() { return this.state.globalAlpha; }
  set lineCap(v) { this.state.lineCap = v; }
  get lineCap() { return this.state.lineCap; }
  set lineJoin(v) { this.state.lineJoin = v; }
  get lineJoin() { return this.state.lineJoin; }
  set font(v) { this.state.font = v; }
  get font() { return this.state.font; }
  set textAlign(v) { this.state.textAlign = v; }
  get textAlign() { return this.state.textAlign; }
  set textBaseline(v) { this.state.textBaseline = v; }
  get textBaseline() { return this.state.textBaseline; }
  set shadowColor(v) { this.state.shadowColor = v; }
  get shadowColor() { return this.state.shadowColor; }
  set shadowBlur(v) { this.state.shadowBlur = v; }
  get shadowBlur() { return this.state.shadowBlur; }

  pt(x, y) {
    const m = this.state.m;
    return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  }
  scaleFactor() {
    const m = this.state.m;
    return Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])) || 1;
  }

  createLinearGradient(x0, y0, x1, y1) {
    return new Gradient('linear', [...this.pt(x0, y0), ...this.pt(x1, y1)]);
  }
  createRadialGradient(x0, y0, r0, x1, y1, r1) {
    const sf = this.scaleFactor();
    return new Gradient('radial', [...this.pt(x0, y0), r0 * sf, ...this.pt(x1, y1), r1 * sf]);
  }

  beginPath() { this.path = []; this.current = null; }
  moveTo(x, y) {
    this.current = { pts: [this.pt(x, y)], closed: false };
    this.path.push(this.current);
  }
  lineTo(x, y) {
    if (!this.current) return this.moveTo(x, y);
    this.current.pts.push(this.pt(x, y));
  }
  closePath() { if (this.current) this.current.closed = true; }
  quadraticCurveTo(cx, cy, x, y) {
    if (!this.current) this.moveTo(cx, cy);
    const [x0, y0] = this.current.pts[this.current.pts.length - 1];
    const [cX, cY] = this.pt(cx, cy);
    const [x1, y1] = this.pt(x, y);
    for (let i = 1; i <= 18; i++) {
      const t = i / 18, u = 1 - t;
      this.current.pts.push([
        u * u * x0 + 2 * u * t * cX + t * t * x1,
        u * u * y0 + 2 * u * t * cY + t * t * y1,
      ]);
    }
  }
  bezierCurveTo(c1x, c1y, c2x, c2y, x, y) {
    if (!this.current) this.moveTo(c1x, c1y);
    const [x0, y0] = this.current.pts[this.current.pts.length - 1];
    const [aX, aY] = this.pt(c1x, c1y);
    const [bX, bY] = this.pt(c2x, c2y);
    const [x1, y1] = this.pt(x, y);
    for (let i = 1; i <= 26; i++) {
      const t = i / 26, u = 1 - t;
      this.current.pts.push([
        u ** 3 * x0 + 3 * u * u * t * aX + 3 * u * t * t * bX + t ** 3 * x1,
        u ** 3 * y0 + 3 * u * u * t * aY + 3 * u * t * t * bY + t ** 3 * y1,
      ]);
    }
  }
  arc(x, y, r, start, end, ccw = false) {
    this.ellipse(x, y, r, r, 0, start, end, ccw);
  }
  ellipse(x, y, rx, ry, rot, start, end, ccw = false) {
    let sweep = end - start;
    if (!ccw && sweep < 0) sweep += Math.PI * 2;
    if (ccw && sweep > 0) sweep -= Math.PI * 2;
    const steps = Math.max(10, Math.min(96, Math.round(Math.abs(sweep) * Math.max(rx, ry) / 3)));
    const cosR = Math.cos(rot), sinR = Math.sin(rot);
    for (let i = 0; i <= steps; i++) {
      const a = start + sweep * (i / steps);
      const ex = Math.cos(a) * rx, ey = Math.sin(a) * ry;
      const px = x + ex * cosR - ey * sinR;
      const py = y + ex * sinR + ey * cosR;
      if (i === 0 && !this.current) this.moveTo(px, py);
      else this.lineTo(px, py);
    }
    if (Math.abs(Math.abs(sweep) - Math.PI * 2) < 0.01) this.closePath();
  }
  rect(x, y, w, h) {
    this.moveTo(x, y);
    this.lineTo(x + w, y);
    this.lineTo(x + w, y + h);
    this.lineTo(x, y + h);
    this.closePath();
  }

  blendSpan(y, x0, x1, style, alpha) {
    if (y < 0 || y >= this.ph) return;
    const xa = Math.max(0, Math.round(x0));
    const xb = Math.min(this.pw - 1, Math.round(x1));
    if (xb < xa) return;
    const px = this.pixels;
    let idx = (y * this.pw + xa) * 4;
    if (style instanceof Gradient) {
      const [gx0, gy0, gr0, gx1, gy1, gr1] = style.kind === 'radial'
        ? style.coords : [style.coords[0], style.coords[1], 0, style.coords[2], style.coords[3], 1];
      const dx = gx1 - gx0, dy = gy1 - gy0;
      const len2 = dx * dx + dy * dy || 1;
      for (let x = xa; x <= xb; x++, idx += 4) {
        let t;
        if (style.kind === 'radial') {
          const d = Math.hypot(x - gx1, y - gy1);
          t = (d - gr0) / Math.max(1e-9, gr1 - gr0);
        } else {
          t = ((x - gx0) * dx + (y - gy0) * dy) / len2;
        }
        const c = style.colorAt(t);
        const a = c[3] * alpha;
        if (a <= 0.003) continue;
        const ia = 1 - a;
        px[idx] = c[0] * a + px[idx] * ia;
        px[idx + 1] = c[1] * a + px[idx + 1] * ia;
        px[idx + 2] = c[2] * a + px[idx + 2] * ia;
      }
    } else {
      const c = parseColor(style);
      const a = c[3] * alpha;
      if (a <= 0.003) return;
      const ia = 1 - a;
      const r = c[0] * a, g = c[1] * a, b = c[2] * a;
      for (let x = xa; x <= xb; x++, idx += 4) {
        px[idx] = r + px[idx] * ia;
        px[idx + 1] = g + px[idx + 1] * ia;
        px[idx + 2] = b + px[idx + 2] * ia;
      }
    }
  }

  // Nonzero-winding scanline fill of polygon subpaths (device coords).
  fillPolygons(subpaths, style, alpha) {
    let minY = Infinity, maxY = -Infinity;
    const edges = [];
    for (const sub of subpaths) {
      const pts = sub.pts;
      if (pts.length < 2) continue;
      const n = pts.length;
      const count = sub.closed ? n : n - 1;
      for (let i = 0; i < count; i++) {
        const [x0, y0] = pts[i];
        const [x1, y1] = pts[(i + 1) % n];
        if (y0 === y1) continue;
        edges.push([x0, y0, x1, y1]);
        minY = Math.min(minY, y0, y1);
        maxY = Math.max(maxY, y0, y1);
      }
    }
    if (!edges.length) return;
    const yStart = Math.max(0, Math.floor(minY));
    const yEnd = Math.min(this.ph - 1, Math.ceil(maxY));
    for (let y = yStart; y <= yEnd; y++) {
      const yc = y + 0.5;
      const crossings = [];
      for (const [x0, y0, x1, y1] of edges) {
        if ((y0 <= yc && y1 > yc) || (y1 <= yc && y0 > yc)) {
          crossings.push([x0 + (yc - y0) / (y1 - y0) * (x1 - x0), y1 > y0 ? 1 : -1]);
        }
      }
      if (crossings.length < 2) continue;
      crossings.sort((a, b) => a[0] - b[0]);
      let winding = 0;
      for (let i = 0; i < crossings.length - 1; i++) {
        winding += crossings[i][1];
        if (winding !== 0) this.blendSpan(y, crossings[i][0], crossings[i + 1][0], style, alpha);
      }
    }
  }

  fill() {
    this.fillPolygons(this.path, this.state.fillStyle, this.state.globalAlpha);
  }

  stroke() {
    const width = this.state.lineWidth * this.scaleFactor();
    const half = width / 2;
    const pieces = [];
    for (const sub of this.path) {
      const pts = sub.pts;
      const n = pts.length;
      const count = sub.closed ? n : n - 1;
      for (let i = 0; i < count; i++) {
        const [x0, y0] = pts[i];
        const [x1, y1] = pts[(i + 1) % n];
        const dx = x1 - x0, dy = y1 - y0;
        const len = Math.hypot(dx, dy);
        if (len < 0.01) continue;
        const nx = -dy / len * half, ny = dx / len * half;
        pieces.push({ pts: [[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], closed: true });
      }
      // Round joins and caps.
      const joints = sub.closed ? pts : pts;
      for (const [jx, jy] of joints) {
        const circle = [];
        for (let i = 0; i < 12; i++) {
          const a = i / 12 * Math.PI * 2;
          circle.push([jx + Math.cos(a) * half, jy + Math.sin(a) * half]);
        }
        pieces.push({ pts: circle, closed: true });
      }
    }
    // Fill piece by piece: overlapping quads and joint circles in one
    // nonzero-winding fill would cancel each other and leave dotted holes.
    for (const piece of pieces) {
      this.fillPolygons([piece], this.state.strokeStyle, this.state.globalAlpha);
    }
  }

  fillRect(x, y, w, h) {
    const corners = [this.pt(x, y), this.pt(x + w, y), this.pt(x + w, y + h), this.pt(x, y + h)];
    this.fillPolygons([{ pts: corners, closed: true }], this.state.fillStyle, this.state.globalAlpha);
  }

  measureText(str) {
    const size = parseFloat(this.state.font.match(/(\d+(?:\.\d+)?)px/)?.[1] || 10);
    return { width: textWidth(str, size) };
  }

  fillText(str, x, y) {
    const font = this.state.font;
    const size = parseFloat(font.match(/(\d+(?:\.\d+)?)px/)?.[1] || 10);
    const bold = /bold|700|600/.test(font);
    const italic = /italic/.test(font);
    const width = textWidth(str, size);
    let startX = x;
    if (this.state.textAlign === 'center') startX = x - width / 2;
    else if (this.state.textAlign === 'right' || this.state.textAlign === 'end') startX = x - width;
    // Baseline: game uses textBaseline 'middle' everywhere.
    const topY = this.state.textBaseline === 'middle' ? y - size * 0.5 : y - size;
    const unit = size / 10;
    const savedStroke = this.state.strokeStyle;
    const savedWidth = this.state.lineWidth;
    const savedCap = this.state.lineCap;
    this.state.strokeStyle = this.state.fillStyle;
    this.state.lineWidth = size * (bold ? 0.135 : 0.1);
    this.state.lineCap = 'round';
    let cursor = startX;
    for (const ch of str) {
      const glyph = GLYPHS[ch] || GLYPHS['?'];
      for (const strokeDef of glyph) {
        const pts = strokeDef.split(' ').map((pair) => {
          const [gx, gy] = pair.split(',').map(Number);
          const shear = italic ? (10 - gy) * unit * 0.16 : 0;
          return [cursor + gx * unit + shear, topY + gy * unit];
        });
        if (pts.length === 1) pts.push([pts[0][0] + 0.01, pts[0][1]]);
        const savedPath = this.path;
        const savedCurrent = this.current;
        this.beginPath();
        pts.forEach(([px, py], i) => (i === 0 ? this.moveTo(px, py) : this.lineTo(px, py)));
        this.stroke();
        this.path = savedPath;
        this.current = savedCurrent;
      }
      cursor += glyphAdvance(ch) * unit;
    }
    this.state.strokeStyle = savedStroke;
    this.state.lineWidth = savedWidth;
    this.state.lineCap = savedCap;
  }

  // Box-downsample to the requested output size; returns RGB bytes.
  toRGB(outW = this.width, outH = this.height) {
    const { pw, ph, pixels } = this;
    const out = new Uint8Array(outW * outH * 3);
    for (let y = 0; y < outH; y++) {
      const y0 = Math.floor(y * ph / outH);
      const y1 = Math.max(y0 + 1, Math.floor((y + 1) * ph / outH));
      for (let x = 0; x < outW; x++) {
        const x0 = Math.floor(x * pw / outW);
        const x1 = Math.max(x0 + 1, Math.floor((x + 1) * pw / outW));
        let r = 0, g = 0, b = 0;
        for (let sy = y0; sy < y1; sy++) {
          let idx = (sy * pw + x0) * 4;
          for (let sx = x0; sx < x1; sx++, idx += 4) {
            r += pixels[idx]; g += pixels[idx + 1]; b += pixels[idx + 2];
          }
        }
        const area = (x1 - x0) * (y1 - y0);
        const o = (y * outW + x) * 3;
        out[o] = r / area; out[o + 1] = g / area; out[o + 2] = b / area;
      }
    }
    return out;
  }
}
