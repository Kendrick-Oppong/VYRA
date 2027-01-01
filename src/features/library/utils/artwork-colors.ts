const BASE64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function decodeThumbhash(hash: string): number[] {
  const bytes: number[] = [];
  let bits = 0;
  let value = 0;
  for (const character of hash) {
    const digit = BASE64.indexOf(character);
    if (digit < 0) break;
    value = (value << 6) | digit;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((value >> bits) & 255);
    }
  }
  return bytes;
}

/** Read the average LPQ color from the ThumbHash header. */
export function thumbhashAverageColor(hash: string): string | null {
  const bytes = decodeThumbhash(hash);
  if (bytes.length < 3) return null;
  const header = bytes[0] | (bytes[1] << 8) | (bytes[2] << 16);
  const luminance = (header & 63) / 63;
  const yellowBlue = ((header >> 6) & 63) / 31.5 - 1;
  const redGreen = ((header >> 12) & 63) / 31.5 - 1;
  const blue = luminance - (2 / 3) * yellowBlue;
  const red = (3 * luminance - blue + redGreen) / 2;
  const green = red - redGreen;
  return "#" + [red, green, blue].map((channel) =>
    Math.round(Math.max(0, Math.min(1, channel)) * 255).toString(16).padStart(2, "0"),
  ).join("");
}

/** Sample the ThumbHash's cosine channels to find a prominent artwork hue.
 * ThumbHash decoding follows the MIT-licensed algorithm by Evan Wallace.
 */
export function thumbhashArtworkColor(hash: string): string | null {
  const bytes = decodeThumbhash(hash);
  if (bytes.length < 6) return thumbhashAverageColor(hash);
  const header = bytes[0] | (bytes[1] << 8) | (bytes[2] << 16);
  const shape = bytes[3] | (bytes[4] << 8);
  const alpha = (header >> 23) !== 0;
  const landscape = (shape >> 15) !== 0;
  const lx = Math.max(3, landscape ? (alpha ? 5 : 7) : shape & 7);
  const ly = Math.max(3, landscape ? shape & 7 : alpha ? 5 : 7);
  const dc = [(header & 63) / 63, ((header >> 6) & 63) / 31.5 - 1, ((header >> 12) & 63) / 31.5 - 1];
  let index = 0;
  const start = alpha ? 6 : 5;
  const readChannel = (nx: number, ny: number, scale: number) => {
    const terms: { x: number; y: number; value: number }[] = [];
    for (let y = 0; y < ny; y++) {
      for (let x = y ? 0 : 1; x * ny < nx * (ny - y); x++) {
        const byte = bytes[start + (index >> 1)];
        if (byte === undefined) return null;
        const value = (((byte >> ((index++ & 1) * 4)) & 15) / 7.5 - 1) * scale;
        terms.push({ x, y, value });
      }
    }
    return terms;
  };
  const l = readChannel(lx, ly, ((header >> 18) & 31) / 31);
  const p = readChannel(3, 3, ((shape >> 3) & 63) / 63 * 1.25);
  const q = readChannel(3, 3, ((shape >> 9) & 63) / 63 * 1.25);
  const a = alpha ? readChannel(5, 5, (bytes[5] >> 4) / 15) : [];
  if (!l || !p || !q || !a) return thumbhashAverageColor(hash);

  const size = 16;
  const cosines = Array.from({ length: size }, (_, position) =>
    Array.from({ length: 7 }, (_, frequency) => Math.cos(Math.PI / size * (position + 0.5) * frequency)),
  );
  const sample = (terms: typeof l, x: number, y: number) => terms.reduce(
    (sum, term) => sum + term.value * cosines[x][term.x] * cosines[y][term.y] * 2, 0,
  );
  const bins = Array.from({ length: 12 }, () => ({ weight: 0, r: 0, g: 0, b: 0 }));
  const clamp = (value: number) => Math.max(0, Math.min(1, value));
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const light = dc[0] + sample(l, x, y);
      const yellowBlue = dc[1] + sample(p, x, y);
      const redGreen = dc[2] + sample(q, x, y);
      const rawBlue = light - 2 / 3 * yellowBlue;
      const rawRed = (3 * light - rawBlue + redGreen) / 2;
      const r = clamp(rawRed);
      const g = clamp(rawRed - redGreen);
      const b = clamp(rawBlue);
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const chroma = max - min;
      const opacity = alpha ? clamp((bytes[5] & 15) / 15 + sample(a, x, y)) : 1;
      if (chroma < 0.08 || max < 0.12 || opacity < 0.2) continue;
      const hue = max === r ? (g - b) / chroma : max === g ? 2 + (b - r) / chroma : 4 + (r - g) / chroma;
      const bin = bins[(Math.round(hue * 2) + 12) % 12];
      const weight = chroma * opacity * (0.25 + 0.75 * max);
      bin.weight += weight;
      bin.r += r * weight;
      bin.g += g * weight;
      bin.b += b * weight;
    }
  }
  const best = bins.reduce((winner, bin) => bin.weight > winner.weight ? bin : winner);
  if (best.weight < size * size * 0.025) return thumbhashAverageColor(hash);
  return "#" + [best.r, best.g, best.b].map((channel) =>
    Math.round(channel / best.weight * 255).toString(16).padStart(2, "0"),
  ).join("");
}

export function artworkFallbackIndex(identity: string, count: number): number {
  let hash = 0;
  for (let index = 0; index < identity.length; index++) {
    hash = (Math.imul(hash, 31) + identity.charCodeAt(index)) | 0;
  }
  return (hash >>> 0) % count;
}

/** Blend two palette or artwork hex colors in sRGB. */
export function mixArtworkColor(base: string, color: string, amount: number): string {
  const weight = Math.max(0, Math.min(1, amount));
  const channels = [1, 3, 5].map((offset) => {
    const from = parseInt(base.slice(offset, offset + 2), 16);
    const to = parseInt(color.slice(offset, offset + 2), 16);
    return Math.round(from + (to - from) * weight).toString(16).padStart(2, "0");
  });
  return "#" + channels.join("");
}

export function artworkColorWithOpacity(color: string, opacity: number): string {
  const channels = [1, 3, 5].map((offset) =>
    parseInt(color.slice(offset, offset + 2), 16),
  );
  const alpha = Math.max(0, Math.min(1, opacity));
  return `rgba(${channels.join(", ")}, ${alpha})`;
}
