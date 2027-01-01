import { Buffer } from "node:buffer";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const palette = JSON.parse(readFileSync(new URL("../src/theme/palette.json", import.meta.url), "utf8"));
const output = new URL("../assets/images/library-artwork/", import.meta.url);
mkdirSync(output, { recursive: true });
const size = 192;
const rgb = (hex) => [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16));
const mix = (a, b, amount) => a.map((channel, index) => channel + (b[index] - channel) * amount);
const smoothstep = (edge0, edge1, value) => {
  const amount = Math.max(0, Math.min(1, (value - edge0) / (edge1 - edge0)));
  return amount * amount * (3 - 2 * amount);
};
const waveY = (x, base, amplitude, frequency, phase, slope = 0) =>
  base + slope * (x - 0.5) + amplitude * Math.sin(x * frequency + phase);
const ellipseLevel = (x, y, cx, cy, rx, ry, rotation = 0) => {
  const dx = x - cx;
  const dy = y - cy;
  const cos = Math.cos(rotation);
  const sin = Math.sin(rotation);
  const rotatedX = dx * cos + dy * sin;
  const rotatedY = -dx * sin + dy * cos;
  return Math.sqrt((rotatedX / rx) ** 2 + (rotatedY / ry) ** 2);
};
const segmentDistance = (x, y, x1, y1, x2, y2) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lengthSquared = dx * dx + dy * dy;
  const amount = lengthSquared === 0
    ? 0
    : Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / lengthSquared));
  return Math.hypot(x - (x1 + amount * dx), y - (y1 + amount * dy));
};
const triangleContains = (x, y, a, b, c) => {
  const side = (point, start, end) =>
    (point[0] - end[0]) * (start[1] - end[1]) - (start[0] - end[0]) * (point[1] - end[1]);
  const point = [x, y];
  const first = side(point, a, b);
  const second = side(point, b, c);
  const third = side(point, c, a);
  const hasNegative = first < 0 || second < 0 || third < 0;
  const hasPositive = first > 0 || second > 0 || third > 0;
  return !(hasNegative && hasPositive);
};

function chunk(type, data) {
  const name = Buffer.from(type);
  const bytes = Buffer.concat([name, data]);
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE((crc ^ 0xffffffff) >>> 0);
  return Buffer.concat([length, bytes, checksum]);
}

palette.artworkFallbacks.forEach(({ style, top: topHex, bottom: bottomHex, wave: waveHex }, variant) => {
  const top = rgb(topHex);
  const bottom = rgb(bottomHex);
  const wave = rgb(waveHex);
  const pixels = Buffer.alloc((size * 3 + 1) * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = x / size;
      const ny = y / size;
      let color = mix(top, bottom, Math.max(0, (ny - 0.18) / 0.82) ** 1.3);

      if (style === "flow") {
        const curve = waveY(nx, 0.58, 0.105, 5.8, 1.7);
        const distance = ny - curve;
        if (distance > 0) color = mix(color, wave, 0.38 * Math.exp(-distance * 8));
        color = mix(color, wave, 0.72 * (1 - smoothstep(0.006, 0.016, Math.abs(distance))));
        color = mix(color, wave, 0.36 * (1 - smoothstep(0.004, 0.012, Math.abs(distance - 0.06))));
      } else if (style === "sunset") {
        const sunDistance = Math.hypot(nx - 0.69, ny - 0.34);
        color = mix(color, wave, 0.92 * (1 - smoothstep(0.145, 0.151, sunDistance)));
        const horizon = waveY(nx, 0.68, 0.025, 7, 0.5);
        color = mix(color, bottom, 0.42 * (1 - smoothstep(horizon - 0.012, horizon + 0.01, ny)));
        for (let ripple = 0; ripple < 5; ripple++) {
          const lineY = horizon + 0.045 + ripple * 0.035 + Math.sin(nx * 13 + ripple) * 0.008;
          color = mix(color, wave, 0.58 * (1 - smoothstep(0.004, 0.012, Math.abs(ny - lineY))));
        }
      } else if (style === "mountain") {
        const peak = (center, base, width, height) => base - height * Math.max(0, 1 - Math.abs(nx - center) / width);
        const farRidge = Math.min(peak(0.27, 0.69, 0.46, 0.32), peak(0.82, 0.69, 0.48, 0.37));
        const nearRidge = Math.min(peak(0.12, 0.82, 0.5, 0.32), peak(0.67, 0.82, 0.52, 0.34));
        if (ny > farRidge) color = mix(color, bottom, 0.44);
        if (ny > nearRidge) color = mix(color, wave, 0.36);
        color = mix(color, wave, 0.7 * (1 - smoothstep(0.004, 0.013, Math.abs(ny - farRidge))));
        color = mix(color, wave, 0.85 * (1 - smoothstep(0.004, 0.013, Math.abs(ny - nearRidge))));
      } else if (style === "orbit") {
        const planet = Math.hypot(nx - 0.5, ny - 0.51);
        color = mix(color, bottom, 0.9 * (1 - smoothstep(0.155, 0.163, planet)));
        const orbit = ellipseLevel(nx, ny, 0.5, 0.51, 0.37, 0.17, -0.38);
        color = mix(color, wave, 0.9 * (1 - smoothstep(0.025, 0.045, Math.abs(orbit - 1))));
        const innerOrbit = ellipseLevel(nx, ny, 0.5, 0.51, 0.26, 0.11, 0.44);
        color = mix(color, wave, 0.52 * (1 - smoothstep(0.018, 0.034, Math.abs(innerOrbit - 1))));
      } else if (style === "equalizer") {
        for (let bar = 0; bar < 9; bar++) {
          const center = 0.14 + bar * 0.09;
          const height = 0.18 + 0.26 * Math.abs(Math.sin(bar * 1.73 + 0.4));
          const inside = Math.abs(nx - center) < 0.022 && Math.abs(ny - 0.52) < height / 2;
          if (inside) color = mix(color, wave, 0.9);
          const capDistance = Math.hypot((nx - center) * 0.55, ny - (0.52 - height / 2));
          color = mix(color, wave, 0.8 * (1 - smoothstep(0.01, 0.018, capDistance)));
        }
      } else if (style === "dunes") {
        const firstDune = waveY(nx, 0.45, 0.105, 5.4, 0.8, 0.2);
        const secondDune = waveY(nx, 0.68, 0.075, 4.2, 2.1, -0.16);
        if (ny > firstDune) color = mix(color, bottom, 0.25);
        if (ny > secondDune) color = mix(color, wave, 0.35);
        color = mix(color, wave, 0.82 * (1 - smoothstep(0.005, 0.015, Math.abs(ny - firstDune))));
        color = mix(color, wave, 0.64 * (1 - smoothstep(0.005, 0.015, Math.abs(ny - secondDune))));
      } else if (style === "prism") {
        const center = [0.5, 0.51];
        const vertices = [
          [0.19, 0.52], [0.35, 0.26], [0.63, 0.28], [0.82, 0.49],
          [0.65, 0.75], [0.39, 0.78], [0.23, 0.63],
        ];
        const facets = [
          mix(bottom, wave, 0.45), mix(bottom, wave, 0.9), mix(top, wave, 0.52),
          mix(bottom, wave, 0.72), mix(bottom, wave, 0.32), mix(top, wave, 0.58),
          mix(bottom, wave, 0.82),
        ];
        vertices.forEach((vertex, facet) => {
          const next = vertices[(facet + 1) % vertices.length];
          if (triangleContains(nx, ny, center, vertex, next)) color = facets[facet];
        });
        vertices.forEach((vertex, edge) => {
          const next = vertices[(edge + 1) % vertices.length];
          const outline = segmentDistance(nx, ny, vertex[0], vertex[1], next[0], next[1]);
          color = mix(color, top, 0.68 * (1 - smoothstep(0.002, 0.008, outline)));
          if (edge % 2 === 0) {
            const facetLine = segmentDistance(nx, ny, center[0], center[1], vertex[0], vertex[1]);
            color = mix(color, wave, 0.42 * (1 - smoothstep(0.002, 0.007, facetLine)));
          }
        });
      } else if (style === "ripple") {
        const radius = Math.hypot(nx - 0.66, ny - 0.38);
        for (let ring = 0; ring < 6; ring++) {
          const ringRadius = 0.075 + ring * 0.065;
          color = mix(color, wave, 0.84 * (1 - smoothstep(0.006, 0.017, Math.abs(radius - ringRadius))));
        }
        color = mix(color, bottom, 0.48 * (1 - smoothstep(0.02, 0.12, radius)));
      } else if (style === "crosscurrent") {
        const upper = waveY(nx, 0.43, 0.085, 6.2, 0.2);
        const lower = waveY(nx, 0.63, 0.11, 5.1, 2.6, 0.1);
        if (ny > upper && ny < lower) color = mix(color, wave, 0.26);
        color = mix(color, wave, 0.86 * (1 - smoothstep(0.005, 0.016, Math.abs(ny - upper))));
        color = mix(color, wave, 0.64 * (1 - smoothstep(0.005, 0.016, Math.abs(ny - lower))));
      } else if (style === "ribbon") {
        for (let band = -1; band <= 1; band++) {
          const ribbonY = nx * 0.56 + 0.34 + band * 0.115 + 0.035 * Math.sin(nx * 8 + band * 1.3);
          const thickness = band === 0 ? 0.052 : 0.018;
          const inside = Math.abs(ny - ribbonY) < thickness;
          if (inside) color = mix(color, wave, band === 0 ? 0.68 : 0.36);
          color = mix(color, wave, 0.82 * (1 - smoothstep(0.003, 0.009, Math.abs(ny - ribbonY))));
        }
      } else if (style === "constellation") {
        const stars = [[0.16, 0.28], [0.37, 0.19], [0.54, 0.38], [0.78, 0.25], [0.83, 0.61], [0.59, 0.77], [0.3, 0.67]];
        const links = [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [5, 6], [6, 2]];
        for (const [start, end] of links) {
          const [x1, y1] = stars[start];
          const [x2, y2] = stars[end];
          const distance = segmentDistance(nx, ny, x1, y1, x2, y2);
          color = mix(color, wave, 0.4 * (1 - smoothstep(0.002, 0.006, distance)));
        }
        stars.forEach(([cx, cy], star) => {
          const distance = Math.hypot(nx - cx, ny - cy);
          const radius = star === 2 ? 0.02 : 0.012;
          color = mix(color, wave, 0.95 * (1 - smoothstep(radius * 0.6, radius, distance)));
        });
      } else if (style === "eclipse") {
        const outer = Math.hypot(nx - 0.49, ny - 0.49);
        color = mix(color, bottom, 0.65 * (1 - smoothstep(0.27, 0.29, outer)));
        color = mix(color, wave, 0.9 * (1 - smoothstep(0.006, 0.018, Math.abs(outer - 0.29))));
        const shadow = Math.hypot(nx - 0.57, ny - 0.43);
        color = mix(color, top, 0.9 * (1 - smoothstep(0.19, 0.2, shadow)));
        color = mix(color, wave, 0.7 * (1 - smoothstep(0.006, 0.016, Math.abs(shadow - 0.2))));
      }

      const grain = (((x * 73 + y * 151 + variant * 31) % 19) - 9) * 0.16;
      const offset = y * (size * 3 + 1) + 1 + x * 3;
      color.forEach((channel, index) => { pixels[offset + index] = Math.max(0, Math.min(255, Math.round(channel + grain))); });
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = 2;
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(pixels)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
  writeFileSync(new URL("wave-" + variant + ".png", output), png);
});
