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

function uint32LittleEndian(bytes: Uint8Array, offset: number) {
  if (offset + 4 > bytes.length) return 0;
  return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(offset, true);
}

function syncSafe(bytes: Uint8Array, offset: number) {
  if (offset + 4 > bytes.length || bytes.subarray(offset, offset + 4).some((byte) => byte > 127)) return 0;
  return (bytes[offset] << 21) | (bytes[offset + 1] << 14) | (bytes[offset + 2] << 7) | bytes[offset + 3];
}

function removeUnsynchronisation(bytes: Uint8Array) {
  const decoded = new Uint8Array(bytes.length);
  let writeOffset = 0;
  for (let readOffset = 0; readOffset < bytes.length; readOffset++) {
    const byte = bytes[readOffset];
    decoded[writeOffset++] = byte;
    if (byte === 0xff && bytes[readOffset + 1] === 0) readOffset++;
  }
  return decoded.subarray(0, writeOffset);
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
    const formatFlags = version === 2 ? 0 : tag[offset + 9];
    const unsupportedFormatFlags =
      version === 3
        ? formatFlags & 0xc0 // Compressed or encrypted frames need extra decoding.
        : version === 4
          ? formatFlags & 0x0c
          : 0;
    if (!unsupportedFormatFlags && (id === "APIC" || id === "PIC")) {
      let frame = tag.subarray(frameStart, frameStart + size);
      const hasGroupIdentifier =
        version === 3
          ? (formatFlags & 0x20) !== 0
          : version === 4 && (formatFlags & 0x40) !== 0;
      const hasDataLengthIndicator = version === 4 && (formatFlags & 0x01) !== 0;
      const framePrefixLength = Number(hasGroupIdentifier) + (hasDataLengthIndicator ? 4 : 0);
      if (framePrefixLength >= frame.length) {
        offset = frameStart + size;
        continue;
      }
      frame = frame.subarray(framePrefixLength);
      if ((flags & 0x80) !== 0 || (version === 4 && (formatFlags & 0x02) !== 0)) {
        frame = removeUnsynchronisation(frame);
      }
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

function decodeBase64(bytes: Uint8Array) {
  const decoded = new Uint8Array(Math.ceil((bytes.length * 3) / 4));
  let accumulator = 0;
  let bitCount = 0;
  let writeOffset = 0;

  for (const byte of bytes) {
    if (byte === 0x3d) break;
    if (byte === 0x09 || byte === 0x0a || byte === 0x0d || byte === 0x20) continue;

    let digit = -1;
    if (byte >= 0x41 && byte <= 0x5a) digit = byte - 0x41;
    else if (byte >= 0x61 && byte <= 0x7a) digit = byte - 0x61 + 26;
    else if (byte >= 0x30 && byte <= 0x39) digit = byte - 0x30 + 52;
    else if (byte === 0x2b) digit = 62;
    else if (byte === 0x2f) digit = 63;
    else return null;

    accumulator = (accumulator << 6) | digit;
    bitCount += 6;
    if (bitCount >= 8) {
      bitCount -= 8;
      decoded[writeOffset++] = (accumulator >> bitCount) & 0xff;
      accumulator &= (1 << bitCount) - 1;
    }
  }

  return decoded.subarray(0, writeOffset);
}

function concatenate(chunks: readonly Uint8Array[], totalSize: number) {
  const result = new Uint8Array(totalSize);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.length;
  }
  return result;
}

function vorbisCommentArtwork(packet: Uint8Array): EmbeddedArtwork | null {
  let offset: number;
  if (ascii(packet, 0, 8) === "OpusTags") offset = 8;
  else if (packet[0] === 3 && ascii(packet, 1, 6) === "vorbis") offset = 7;
  else return null;

  const vendorLength = uint32LittleEndian(packet, offset);
  offset += 4;
  if (vendorLength > packet.length - offset) return null;
  offset += vendorLength;

  const commentCount = uint32LittleEndian(packet, offset);
  offset += 4;
  if (commentCount > 20_000) return null;

  let fallback: EmbeddedArtwork | null = null;
  for (let index = 0; index < commentCount; index++) {
    const commentLength = uint32LittleEndian(packet, offset);
    offset += 4;
    if (commentLength > packet.length - offset) return fallback;
    const comment = packet.subarray(offset, offset + commentLength);
    offset += commentLength;

    const separator = comment.indexOf(0x3d);
    if (separator <= 0) continue;
    const key = ascii(comment, 0, separator).toUpperCase();
    if (key !== "METADATA_BLOCK_PICTURE" && key !== "COVERART") continue;
    const value = decodeBase64(comment.subarray(separator + 1));
    if (!value?.length) continue;

    if (key === "METADATA_BLOCK_PICTURE") {
      const picture = flacPicture(value);
      if (picture?.type === 3) return picture.artwork;
      fallback ??= picture?.artwork ?? null;
    } else if (key === "COVERART") {
      fallback ??= imageAt(value, 0);
    }
  }

  return fallback;
}

async function readOggArtwork(reader: ArtworkReader): Promise<EmbeddedArtwork | null> {
  let offset = 0;
  let streamSerial: number | null = null;
  let packetIndex = 0;
  let packetLength = 0;
  let packetChunks: Uint8Array[] = [];

  for (let pageIndex = 0; pageIndex < 128 && offset + 27 <= reader.size; pageIndex++) {
    const header = await reader.read(offset, 27);
    if (header.length < 27 || ascii(header, 0, 4) !== "OggS" || header[4] !== 0) return null;

    const serial = uint32LittleEndian(header, 14);
    streamSerial ??= serial;
    const segmentCount = header[26];
    const lacing = await reader.read(offset + 27, segmentCount);
    if (lacing.length !== segmentCount) return null;

    let payloadLength = 0;
    for (const segmentLength of lacing) payloadLength += segmentLength;
    const payloadStart = offset + 27 + segmentCount;
    if (payloadStart + payloadLength > reader.size) return null;
    const payload = await reader.read(payloadStart, payloadLength);
    if (payload.length !== payloadLength) return null;

    if (serial === streamSerial) {
      let payloadOffset = 0;
      for (const segmentLength of lacing) {
        if (packetLength + segmentLength > MAX_METADATA_BYTES) return null;
        packetChunks.push(payload.subarray(payloadOffset, payloadOffset + segmentLength));
        packetLength += segmentLength;
        payloadOffset += segmentLength;

        if (segmentLength < 255) {
          packetIndex++;
          if (packetIndex === 2) {
            return vorbisCommentArtwork(concatenate(packetChunks, packetLength));
          }
          packetChunks = [];
          packetLength = 0;
        }
      }
    }

    offset = payloadStart + payloadLength;
  }

  return null;
}

async function readApeArtwork(reader: ArtworkReader): Promise<EmbeddedArtwork | null> {
  const footerOffsets = [reader.size - 32, reader.size - 160];
  for (const footerOffset of footerOffsets) {
    if (footerOffset < 0) continue;
    const footer = await reader.read(footerOffset, 32);
    if (footer.length !== 32 || ascii(footer, 0, 8) !== "APETAGEX") continue;

    const version = uint32LittleEndian(footer, 8);
    const tagSize = uint32LittleEndian(footer, 12);
    const itemCount = uint32LittleEndian(footer, 16);
    if ((version !== 1000 && version !== 2000) || tagSize < 32 || tagSize > MAX_METADATA_BYTES) continue;

    const itemsLength = tagSize - 32;
    const itemsStart = footerOffset - itemsLength;
    if (itemsStart < 0) continue;
    const items = await reader.read(itemsStart, itemsLength);
    if (items.length !== itemsLength || itemCount > 20_000) continue;

    let offset = 0;
    let fallback: EmbeddedArtwork | null = null;
    for (let index = 0; index < itemCount; index++) {
      if (offset + 8 > items.length) break;
      const valueLength = uint32LittleEndian(items, offset);
      offset += 8; // Value length and item flags.
      const keyStart = offset;
      while (offset < items.length && items[offset] !== 0) offset++;
      if (offset >= items.length) break;
      const key = ascii(items, keyStart, offset - keyStart).toLowerCase();
      offset++;
      if (valueLength > items.length - offset) break;
      const value = items.subarray(offset, offset + valueLength);
      offset += valueLength;

      if (!key.startsWith("cover art")) continue;
      const filenameEnd = value.indexOf(0);
      const imageStart = filenameEnd >= 0 ? filenameEnd + 1 : 0;
      const image = imageAt(value, imageStart);
      if (key === "cover art (front)" && image) return image;
      fallback ??= image;
    }

    if (fallback) return fallback;
  }
  return null;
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
    if (version >= 2 && version <= 4 && size > 0 && size <= MAX_METADATA_BYTES && size + 10 <= reader.size) {
      const artwork = id3Artwork(await reader.read(10, size), version, header[5]);
      if (artwork) return artwork;
    }
  }
  if (ascii(header, 0, 4) === "OggS") return readOggArtwork(reader);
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
  if (ascii(header, 4, 4) === "ftyp") {
    let offset = 0;
    for (let count = 0; count < 128 && offset + 8 <= reader.size; count++) {
      const atom = await reader.read(offset, 8);
      if (atom.length < 8) break;
      let size = uint32(atom, 0);
      const type = ascii(atom, 4, 4);
      let headerSize = 8;
      if (size === 1) {
        const extended = await reader.read(offset + 8, 8);
        if (extended.length < 8) break;
        size = uint32(extended, 0) * 0x100000000 + uint32(extended, 4);
        headerSize = 16;
      } else if (size === 0) size = reader.size - offset;
      if (!Number.isSafeInteger(size) || size < headerSize || offset + size > reader.size) break;
      if (type === "moov") {
        if (size > MAX_METADATA_BYTES) break;
        const artwork = atomArtwork(await reader.read(offset, size));
        if (artwork) return artwork;
        break;
      }
      offset += size;
    }
  }
  return readApeArtwork(reader);
}
