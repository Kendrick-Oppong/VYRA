import { Directory, File, FileMode, Paths } from "expo-file-system";
import { ARTWORK_EXTRACTION_CONCURRENCY, ARTWORK_REQUEST_CACHE_LIMIT } from "../constants/artwork";
import type { ArtworkSource } from "@/features/player/playback-types";
import { readEmbeddedArtwork } from "../utils/embedded-artwork";
import { artworkSourceKey, resolveArtworkSource } from "../utils/artwork-source";
import { libraryArtworkNativeModule } from "../../../../modules/library-artwork/src/LibraryArtworkModule";

const artworkDirectory = new Directory(Paths.cache, "library-artwork");
const requests = new Map<string, Promise<string | null>>();
const waiting: (() => void)[] = [];
let active = 0;

function cacheKey(value: string) {
  let first = 2166136261;
  let second = 5381;
  for (let index = 0; index < value.length; index++) {
    const code = value.charCodeAt(index);
    first = Math.imul(first ^ code, 16777619);
    second = Math.imul(second, 33) ^ code;
  }
  return (first >>> 0).toString(36) + "-" + (second >>> 0).toString(36);
}

function runLimited<T>(work: () => Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const start = () => {
      active++;
      void work().then(resolve, reject).finally(() => {
        active--;
        waiting.shift()?.();
      });
    };
    if (active < ARTWORK_EXTRACTION_CONCURRENCY) start();
    else waiting.push(start);
  });
}

async function extractArtwork(uri: string): Promise<string | null> {
  const key = cacheKey(uri);
  for (const extension of ["jpg", "png", "webp"]) {
    const cached = new File(artworkDirectory, key + "." + extension);
    if (cached.exists) return cached.uri;
  }

  try {
    const nativeArtworkUri = await libraryArtworkNativeModule?.getArtworkUriAsync(uri);
    if (nativeArtworkUri) return nativeArtworkUri;
  } catch {
    // Fall through to the format readers below when the platform extractor fails.
  }

  const handle = new File(uri).open(FileMode.ReadOnly);
  try {
    const size = handle.size;
    if (size === null || size < 10) return null;
    const artwork = await readEmbeddedArtwork({
      size,
      read: async (offset, length) => {
        handle.offset = offset;
        return handle.readBytes(length);
      },
    });
    if (!artwork) return null;
    artworkDirectory.create({ intermediates: true, idempotent: true });
    const destination = new File(artworkDirectory, key + "." + artwork.extension);
    await destination.write(artwork.bytes);
    return destination.uri;
  } finally {
    handle.close();
  }
}

export function getLibraryArtwork(source: ArtworkSource): Promise<string | null> {
  const identity = artworkSourceKey(source);
  if (!identity) return Promise.resolve(null);
  const existing = requests.get(identity);
  if (existing) return existing;

  const request = runLimited(async () => {
    const uri = await resolveArtworkSource(source);
    return uri ? extractArtwork(uri) : null;
  }).catch((error: unknown) => {
    if (requests.get(identity) === request) requests.delete(identity);
    throw error;
  });
  requests.set(identity, request);
  // Bound the in-memory cache while keeping extracted images on disk.
  if (requests.size > ARTWORK_REQUEST_CACHE_LIMIT) {
    requests.delete(requests.keys().next().value!);
  }
  return request;
}
