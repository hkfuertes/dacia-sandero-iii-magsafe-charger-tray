// Minimal STL rasterizer: node render_stl.js out.png yawDeg pitchDeg color.stl [color.stl ...]  (color = #rrggbb or rrggbb)
// ponytail: flat-shaded orthographic software render, no dependencies; use SolidCraft renders when the app is open.
const fs = require('fs'), zlib = require('zlib');
const [out, yawDeg, pitchDeg, ...parts] = process.argv.slice(2);
const SS = 2, W = 1200 * SS, H = 900 * SS;
const yaw = yawDeg * Math.PI / 180, pitch = pitchDeg * Math.PI / 180;
const eye = [Math.cos(pitch) * Math.sin(yaw), Math.cos(pitch) * Math.cos(yaw), Math.sin(pitch)]; // target -> eye
const norm = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const right = norm(cross([0, 0, 1], eye)), up = cross(eye, right);
const light = norm([-0.4 * right[0] + 0.5 * up[0] + 0.75 * eye[0], -0.4 * right[1] + 0.5 * up[1] + 0.75 * eye[1], -0.4 * right[2] + 0.5 * up[2] + 0.75 * eye[2]]); // camera-space top-left-front

function loadStl(path) {
  const b = fs.readFileSync(path), n = b.readUInt32LE(80), tris = [];
  for (let i = 0; i < n; i++) {
    const o = 84 + i * 50, f = k => b.readFloatLE(o + 12 + k * 4);
    tris.push([f(0), f(1), f(2), f(3), f(4), f(5), f(6), f(7), f(8)]);
  }
  return tris;
}
const tris = [];
for (const spec of parts) {
  const [file, hex] = spec.split('='), rgb = [0, 2, 4].map(i => parseInt(hex.replace('#', '').slice(i, i + 2), 16));
  for (const t of loadStl(file)) tris.push({ t, rgb });
}
// Fit orthographic frame to projected bounds
let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, minZ = 1e9, maxZ = -1e9;
for (const { t } of tris) for (let k = 0; k < 3; k++) {
  const p = [t[k * 3], t[k * 3 + 1], t[k * 3 + 2]], x = dot(p, right), y = dot(p, up), z = dot(p, eye);
  minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z);
}
const margin = 0.06, scale = Math.min(W * (1 - 2 * margin) / (maxX - minX), H * (1 - 2 * margin) / (maxY - minY));
const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
const color = new Float32Array(W * H * 3), depth = new Float32Array(W * H).fill(-1e9);
const bg = [246, 246, 248];
for (let i = 0; i < W * H; i++) { color[i * 3] = bg[0]; color[i * 3 + 1] = bg[1]; color[i * 3 + 2] = bg[2]; }
const proj = p => { const x = dot(p, right), y = dot(p, up); return [(x - cx) * scale + W / 2, (cy - y) * scale + H / 2, dot(p, eye)]; };

let drawn = 0, writes = 0;
for (const { t, rgb } of tris) {
  const a = [t[0], t[1], t[2]], b = [t[3], t[4], t[5]], c = [t[6], t[7], t[8]];
  const n = norm(cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]));
  if (dot(n, eye) <= 0) continue; // back face of a closed mesh
  const pa = proj(a), pb = proj(b), pc = proj(c);
  const area = (pb[0] - pa[0]) * (pc[1] - pa[1]) - (pc[0] - pa[0]) * (pb[1] - pa[1]);
  if (area >= 0) continue; // screen-space back face (y down)
  const lam = 0.28 + 0.72 * Math.max(0, dot(n, light)), spec = 0.18 * Math.pow(Math.max(0, dot(n, eye)), 40);
  const col = rgb.map(v => Math.min(255, v * lam + 255 * spec));
  const x0 = Math.max(0, Math.floor(Math.min(pa[0], pb[0], pc[0]))), x1 = Math.min(W - 1, Math.ceil(Math.max(pa[0], pb[0], pc[0])));
  const y0 = Math.max(0, Math.floor(Math.min(pa[1], pb[1], pc[1]))), y1 = Math.min(H - 1, Math.ceil(Math.max(pa[1], pb[1], pc[1])));
  const inv = 1 / area;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5;
    const w0 = ((pb[0] - px) * (pc[1] - py) - (pc[0] - px) * (pb[1] - py)) * inv;
    const w1 = ((pc[0] - px) * (pa[1] - py) - (pa[0] - px) * (pc[1] - py)) * inv;
    const w2 = 1 - w0 - w1;
    if (w0 < 0 || w1 < 0 || w2 < 0) continue;
    const z = w0 * pa[2] + w1 * pb[2] + w2 * pc[2], i = y * W + x;
    if (z > depth[i]) { depth[i] = z; color[i * 3] = col[0]; color[i * 3 + 1] = col[1]; color[i * 3 + 2] = col[2]; writes++; }
  }
  drawn++;
}
if (process.env.DBG) console.log({ scale, cx, cy, writes, sample: tris.slice(0, 3).map(({ t }) => proj([t[0], t[1], t[2]])) });
// Box-filter downsample
const w = W / SS, h = H / SS, px = Buffer.alloc(w * h * 4);
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
  let r = 0, g = 0, b = 0;
  for (let dy = 0; dy < SS; dy++) for (let dx = 0; dx < SS; dx++) { const i = ((y * SS + dy) * W + x * SS + dx) * 3; r += color[i]; g += color[i + 1]; b += color[i + 2]; }
  const k = (y * w + x) * 4, s = 1 / (SS * SS);
  px[k] = r * s; px[k + 1] = g * s; px[k + 2] = b * s; px[k + 3] = 255;
}
// PNG encode
const raw = Buffer.alloc((w * 4 + 1) * h);
for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; px.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); }
const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = b => { let c = 0xffffffff; for (const v of b) c = crcTable[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
fs.writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
console.log(`${out}: ${tris.length} tris, ${drawn} front faces, ${w}x${h}`);
