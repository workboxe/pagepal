// Scan processing on raw pixels. It has no browser or phone dependencies.

export type Point = { x: number; y: number };
// Corners as fractions of the photo: top left, top right, bottom right, bottom left.
export type Quad = [Point, Point, Point, Point];
export type ScanMode = "colour" | "gray" | "bw";
export type ScanSettings = {
  // Left out until the student moves a corner; edges are then found automatically.
  quad?: Quad;
  turn: 0 | 1 | 2 | 3;
  mode: ScanMode;
  enhance: boolean;
  brightness: number;
  contrast: number;
};
export type Pixels = { data: Uint8ClampedArray; width: number; height: number };

export const defaultScan: ScanSettings = { turn: 0, mode: "colour", enhance: true, brightness: 0, contrast: 0 };
export const fullPage: Quad = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }];

const blank = (width: number, height: number): Pixels => ({ data: new Uint8ClampedArray(width * height * 4), width, height });
const luminance = (d: Uint8ClampedArray, i: number) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];

// The brightness that best separates paper from the surface under it.
function otsu(values: Uint8Array) {
  const counts = new Array<number>(256).fill(0);
  let total = 0;
  for (const v of values) {
    counts[v]++;
    total += v;
  }
  let below = 0;
  let sum = 0;
  let best = 0;
  let level = 127;
  for (let t = 0; t < 256; t++) {
    below += counts[t];
    sum += t * counts[t];
    const above = values.length - below;
    if (!below || !above) continue;
    const spread = below * above * (sum / below - (total - sum) / above) ** 2;
    if (spread > best) {
      best = spread;
      level = t;
    }
  }
  return level;
}

// Finds a light page on a darker surface. Pass a small copy of the photo.
// Returns nothing when no clear page is found, so the whole photo is kept.
export function detectCorners({ data, width, height }: Pixels): Quad | undefined {
  const size = width * height;
  const gray = new Uint8Array(size);
  for (let i = 0; i < size; i++) gray[i] = luminance(data, i * 4);
  const level = otsu(gray);
  const seen = new Uint8Array(size);
  const stack = new Int32Array(size);
  let best: { area: number; corners: number[] } | undefined;

  for (let start = 0; start < size; start++) {
    if (seen[start] || gray[start] <= level) continue;
    let top = 0;
    let area = 0;
    // The pixels furthest towards each corner of the photo.
    const corners = [start, start, start, start];
    const reach = [Infinity, -Infinity, -Infinity, Infinity];
    stack[top++] = start;
    seen[start] = 1;
    while (top) {
      const at = stack[--top];
      const x = at % width;
      const y = (at - x) / width;
      area++;
      const sum = x + y;
      const difference = x - y;
      if (sum < reach[0]) { reach[0] = sum; corners[0] = at; }
      if (difference > reach[1]) { reach[1] = difference; corners[1] = at; }
      if (sum > reach[2]) { reach[2] = sum; corners[2] = at; }
      if (difference < reach[3]) { reach[3] = difference; corners[3] = at; }
      for (const next of [x > 0 ? at - 1 : -1, x < width - 1 ? at + 1 : -1, at - width, at + width]) {
        if (next < 0 || next >= size || seen[next] || gray[next] <= level) continue;
        seen[next] = 1;
        stack[top++] = next;
      }
    }
    if (!best || area > best.area) best = { area, corners };
  }
  if (!best || best.area < size * 0.15 || best.area > size * 0.97) return undefined;

  const points = best.corners.map((at) => ({ x: at % width, y: Math.floor(at / width) }));
  // The page should fill most of the shape its corners make, or the corners are wrong.
  const outline = Math.abs(points.reduce((sum, p, i) => {
    const q = points[(i + 1) % 4];
    return sum + p.x * q.y - q.x * p.y;
  }, 0)) / 2;
  const filled = best.area / outline;
  if (!outline || filled < 0.75 || filled > 1.25) return undefined;
  // Pulled in very slightly, so no strip of the surface shows along the edges.
  const middle = { x: points.reduce((sum, p) => sum + p.x, 0) / 4, y: points.reduce((sum, p) => sum + p.y, 0) / 4 };
  return points.map((p) => ({
    x: (p.x + (middle.x - p.x) * 0.012) / (width - 1),
    y: (p.y + (middle.y - p.y) * 0.012) / (height - 1),
  })) as Quad;
}

// Straightens the four corners into a rectangle, correcting the camera angle.
export function straighten(source: Pixels, quad: Quad, maxSide: number): Pixels {
  const [a, b, c, d] = quad.map((p) => ({ x: p.x * (source.width - 1), y: p.y * (source.height - 1) }));
  const length = (p: Point, q: Point) => Math.hypot(p.x - q.x, p.y - q.y);
  let width = Math.max(length(a, b), length(d, c)) + 1;
  let height = Math.max(length(a, d), length(b, c)) + 1;
  const shrink = Math.min(1, maxSide / Math.max(width, height));
  width = Math.max(1, Math.round(width * shrink));
  height = Math.max(1, Math.round(height * shrink));

  // Projective mapping from the unit square onto the corners.
  const sx = a.x - b.x + c.x - d.x;
  const sy = a.y - b.y + c.y - d.y;
  const dx1 = b.x - c.x, dx2 = d.x - c.x, dy1 = b.y - c.y, dy2 = d.y - c.y;
  const det = dx1 * dy2 - dx2 * dy1;
  const g = det ? (sx * dy2 - dx2 * sy) / det : 0;
  const h = det ? (dx1 * sy - sx * dy1) / det : 0;
  const m = [b.x - a.x + g * b.x, d.x - a.x + h * d.x, a.x, b.y - a.y + g * b.y, d.y - a.y + h * d.y, a.y];

  const out = blank(width, height);
  const from = source.data;
  for (let row = 0; row < height; row++) {
    const v = height > 1 ? row / (height - 1) : 0;
    for (let col = 0; col < width; col++) {
      const u = width > 1 ? col / (width - 1) : 0;
      const w = g * u + h * v + 1;
      const x = Math.min(source.width - 1, Math.max(0, (m[0] * u + m[1] * v + m[2]) / w));
      const y = Math.min(source.height - 1, Math.max(0, (m[3] * u + m[4] * v + m[5]) / w));
      const x0 = Math.floor(x), y0 = Math.floor(y);
      const x1 = Math.min(source.width - 1, x0 + 1), y1 = Math.min(source.height - 1, y0 + 1);
      const fx = x - x0, fy = y - y0;
      const i00 = (y0 * source.width + x0) * 4, i10 = (y0 * source.width + x1) * 4;
      const i01 = (y1 * source.width + x0) * 4, i11 = (y1 * source.width + x1) * 4;
      const to = (row * width + col) * 4;
      for (let k = 0; k < 3; k++) {
        const upper = from[i00 + k] + (from[i10 + k] - from[i00 + k]) * fx;
        const lower = from[i01 + k] + (from[i11 + k] - from[i01 + k]) * fx;
        out.data[to + k] = upper + (lower - upper) * fy;
      }
      out.data[to + 3] = 255;
    }
  }
  return out;
}

// Quarter turns clockwise.
export function rotate(source: Pixels, turn: number): Pixels {
  const turns = turn % 4;
  if (!turns) return source;
  const { width, height } = source;
  const out = turns === 2 ? blank(width, height) : blank(height, width);
  const from = new Uint32Array(source.data.buffer, source.data.byteOffset, width * height);
  const to = new Uint32Array(out.data.buffer);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const nx = turns === 1 ? height - 1 - y : turns === 2 ? width - 1 - x : y;
      const ny = turns === 1 ? x : turns === 2 ? height - 1 - y : width - 1 - x;
      to[ny * out.width + nx] = from[y * width + x];
    }
  }
  return out;
}

// Readability: automatic levels, colour mode, brightness and contrast. Changes the pixels given.
export function adjust(image: Pixels, { mode, enhance, brightness, contrast }: ScanSettings): Pixels {
  const { data, width, height } = image;
  const size = width * height;

  if (enhance) {
    // Stretch so the darkest ink becomes black and the paper becomes white.
    const counts = new Array<number>(256).fill(0);
    for (let i = 0; i < size; i++) counts[Math.round(luminance(data, i * 4))]++;
    const at = (share: number) => {
      let seen = 0;
      for (let v = 0; v < 256; v++) if ((seen += counts[v]) >= size * share) return v;
      return 255;
    };
    const low = at(0.01);
    const high = at(0.8);
    if (high - low > 30) {
      for (let i = 0; i < size * 4; i += 4) for (let k = 0; k < 3; k++) data[i + k] = ((data[i + k] - low) * 255) / (high - low);
    }
  }

  if (mode !== "colour") {
    for (let i = 0; i < size * 4; i += 4) data[i] = data[i + 1] = data[i + 2] = luminance(data, i);
  }

  const gain = (100 + contrast) / 100;
  const shift = brightness * 1.5;
  if (mode !== "bw") {
    if (gain !== 1 || shift) {
      for (let i = 0; i < size * 4; i += 4) for (let k = 0; k < 3; k++) data[i + k] = (data[i + k] - 128) * gain + 128 + shift;
    }
    return image;
  }

  // Black and white compares each pixel with its surroundings, so shadows do not turn black.
  const sums = new Float64Array((width + 1) * (height + 1));
  for (let y = 0; y < height; y++) {
    let line = 0;
    for (let x = 0; x < width; x++) {
      line += data[(y * width + x) * 4];
      sums[(y + 1) * (width + 1) + x + 1] = sums[y * (width + 1) + x + 1] + line;
    }
  }
  const radius = Math.max(8, Math.round(Math.max(width, height) / 40));
  // Brighter gives a lighter result; more contrast keeps fainter marks.
  const keep = Math.min(0.99, Math.max(0.5, 0.85 - brightness / 250 + contrast / 600));
  const result = new Uint8ClampedArray(size);
  for (let y = 0; y < height; y++) {
    const y0 = Math.max(0, y - radius), y1 = Math.min(height, y + radius + 1);
    for (let x = 0; x < width; x++) {
      const x0 = Math.max(0, x - radius), x1 = Math.min(width, x + radius + 1);
      const total = sums[y1 * (width + 1) + x1] - sums[y0 * (width + 1) + x1] - sums[y1 * (width + 1) + x0] + sums[y0 * (width + 1) + x0];
      const mean = total / ((x1 - x0) * (y1 - y0));
      const value = data[(y * width + x) * 4];
      result[y * width + x] = value < mean * keep || value < 60 ? 0 : 255;
    }
  }
  for (let i = 0; i < size; i++) data[i * 4] = data[i * 4 + 1] = data[i * 4 + 2] = result[i];
  return image;
}
