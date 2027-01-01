import type { ArtworkReader, EmbeddedArtwork } from "../types/embedded-artwork";

export type { ArtworkReader, EmbeddedArtwork } from "../types/embedded-artwork";

const MAX_METADATA_BYTES = 8 * 1024 * 1024;

function ascii(bytes: Uint8Array, offset: number, length: number) {
  return String.fromCharCode(...bytes.subarray(offset, offset + length));
}

function uint32(bytes: Uint8Array, offset: number) {
  if (offset + 4 > bytes.length) return 0;
  return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(offset);
}

function syncSafe(bytes: Uint8Array, offset: number) {
  if (offset + 4 > bytes.length || bytes.subarray(offset, offset + 4).some((byte) => byte > 127)) return 0;
  return (bytes[offset] << 21) | (bytes[offset + 1] << 14) | (bytes[offset + 2] << 7) | bytes[offset + 3];
}

function imageAt(bytes: Uint8Array, start: number): EmbeddedArtwork | null {
  const image = bytes.subarray(start);
  if (image[0] === 0xff && image[1] === 0xd8 && image[2] === 0xff) return { bytes: image, extension: "jpg" };
  if (image[0] === 0x89 && ascii(image, 1, 3) === "PNG") return { bytes: image, extension: "png" };
  if (ascii(image, 0, 4) === "RIFF" && ascii(image, 8, 4) === "WEBP") return { bytes: image, extension: "webp" };
  return null;
}

function pictureFrame(frame: Uint8Array, version: number): EmbeddedArtwork | null {
  if (frame.length < 5) return null;
  const encoding = frame[0];
  let offset = 1;
  if (version === 2) {
    offset += 3;
  } else {
    while (offset < frame.length && frame[offset] !== 0) offset++;
    offset++;
  }
  if (offset >= frame.length) return null;
  offset++; // Picture type
  if (encoding === 1 || encoding === 2) {
    while (offset + 1 < frame.length && (frame[offset] !== 0 || frame[offset + 1] !== 0)) offset += 2;
    offset += 2;
  } else {
    while (offset < frame.length && frame[offset] !== 0) offset++;
    offset++;
  }
  return imageAt(frame, offset);
}

function id3Artwork(tag: Uint8Array, version: number, flags: number): EmbeddedArtwork | null {
  if (flags & 0x80) return null; // Unsynchronized tags need decoding first.
  let offset = 0;
  if (flags & 0x40) {
    if (version === 3) offset = 4 + uint32(tag, 0);
    else if (version === 4) offset = syncSafe(tag, 0);
    else return null;
  }
  const headerSize = version === 2 ? 6 : 10;
  let first: EmbeddedArtwork | null = null;
  while (offset + headerSize <= tag.length) {
    const id = ascii(tag, offset, version === 2 ? 3 : 4);
    if (!/^[A-Z0-9]+$/.test(id)) break;
    const size = version === 2
      ? (tag[offset + 3] << 16) | (tag[offset + 4] << 8) | tag[offset + 5]
      : version === 4 ? syncSafe(tag, offset + 4) : uint32(tag, offset + 4);
    const frameStart = offset + headerSize;
    if (!size || frameStart + size > tag.length) break;
    const hasFlags = version !== 2 && (tag[offset + 8] !== 0 || tag[offset + 9] !== 0);
    if (!hasFlags && (id === "APIC" || id === "PIC")) {
      const frame = tag.subarray(frameStart, frameStart + size);
      const picture = pictureFrame(frame, version);
      if (picture) {
        let typeOffset = 1;
        if (version === 2) typeOffset = 4;
        else {
          while (typeOffset < frame.length && frame[typeOffset] !== 0) typeOffset++;
          typeOffset++;
        }
        if (frame[typeOffset] === 3) return picture;
        first ??= picture;
      }
    }
    offset = frameStart + size;
  }
  return first;
}

function flacPicture(
  block: Uint8Array,
): { type: number; artwork: EmbeddedArtwork } | null {
  if (block.length < 32) return null;
  const type = uint32(block, 0);
  let offset = 8 + uint32(block, 4);
  if (offset + 4 > block.length) return null;
  offset += 4 + uint32(block, offset);
  if (offset + 20 > block.length) return null;
  offset += 16;
  const size = uint32(block, offset);
  offset += 4;
  if (size > block.length - offset) return null;
  const artwork = imageAt(block.subarray(offset, offset + size), 0);
  return artwork ? { type, artwork } : null;
}

function atomArtwork(bytes: Uint8Array, start = 0, end = bytes.length, depth = 0): EmbeddedArtwork | null {
  if (depth > 6) return null;
  let offset = start;
  while (offset + 8 <= end) {
    let size = uint32(bytes, offset);
    const type = ascii(bytes, offset + 4, 4);
    let headerSize = 8;
    if (size === 1) {
      if (offset + 16 > end) break;
      size = uint32(bytes, offset + 8) * 0x100000000 + uint32(bytes, offset + 12);
      headerSize = 16;
    } else if (size === 0) {
      size = end - offset;
    }
    if (!Number.isSafeInteger(size) || size < headerSize || offset + size > end) break;
    if (type === "data" && size > headerSize + 8) {
      const image = imageAt(bytes.subarray(offset + headerSize + 8, offset + size), 0);
      if (image) return image;
    }
    if (["moov", "udta", "meta", "ilst", "covr"].includes(type)) {
      const childStart = offset + headerSize + (type === "meta" ? 4 : 0);
      const image = atomArtwork(bytes, childStart, offset + size, depth + 1);
      if (image) return image;
    }
    offset += size;
  }
  return null;
}

export async function readEmbeddedArtwork(reader: ArtworkReader): Promise<EmbeddedArtwork | null> {
  const header = await reader.read(0, 10);
  if (header.length < 10) return null;
  if (ascii(header, 0, 3) === "ID3") {
    const version = header[3];
    const size = syncSafe(header, 6);
    if (version < 2 || version > 4 || !size || size > MAX_METADATA_BYTES || size + 10 > reader.size) return null;
    return id3Artwork(await reader.read(10, size), version, header[5]);
  }
  if (ascii(header, 0, 4) === "fLaC") {
    let offset = 4;
    let fallback: EmbeddedArtwork | null = null;
    for (let count = 0; count < 128 && offset + 4 <= reader.size; count++) {
      const block = await reader.read(offset, 4);
      if (block.length < 4) return null;
      const size = (block[1] << 16) | (block[2] << 8) | block[3];
      if (offset + 4 + size > reader.size) return null;
      if ((block[0] & 0x7f) === 6 && size <= MAX_METADATA_BYTES) {
        const picture = flacPicture(await reader.read(offset + 4, size));
        if (picture?.type === 3) return picture.artwork;
        fallback ??= picture?.artwork ?? null;
      }
      if (block[0] & 0x80) break;
      offset += 4 + size;
    }
    return fallback;
  }
  if (ascii(header, 4, 4) !== "ftyp") return null;
  let offset = 0;
  for (let count = 0; count < 128 && offset + 8 <= reader.size; count++) {
    const atom = await reader.read(offset, 8);
    if (atom.length < 8) return null;
    let size = uint32(atom, 0);
    const type = ascii(atom, 4, 4);
    let headerSize = 8;
    if (size === 1) {
      const extended = await reader.read(offset + 8, 8);
      if (extended.length < 8) return null;
      size = uint32(extended, 0) * 0x100000000 + uint32(extended, 4);
      headerSize = 16;
    } else if (size === 0) size = reader.size - offset;
    if (!Number.isSafeInteger(size) || size < headerSize || offset + size > reader.size) return null;
    if (type === "moov") {
      if (size > MAX_METADATA_BYTES) return null;
      return atomArtwork(await reader.read(offset, size));
    }
    offset += size;
  }
  return null;
}
