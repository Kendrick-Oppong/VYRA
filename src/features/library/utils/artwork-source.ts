import * as MediaLibrary from "expo-media-library";
import * as LegacyMediaLibrary from "expo-media-library/legacy";
import type { ArtworkSource } from "@/features/player/playback-types";

export function artworkSourceKey(source?: ArtworkSource): string | null {
  if (!source) return null;
  return source.type === "uri"
    ? `uri:${source.uri}`
    : `device-asset:${source.assetId}`;
}

function normalizeLocalArtworkUri(uri: string) {
  const normalized = encodeURI(uri).replace(/%25([0-9a-f]{2})/gi, "%$1");
  return /^file:\/\//i.test(normalized)
    ? normalized.replace(/\?/g, "%3F").replace(/#/g, "%23")
    : normalized;
}

export async function resolveArtworkSource(
  source: ArtworkSource,
): Promise<string | null> {
  const uri =
    source.type === "uri"
      ? source.uri
      : process.env.EXPO_OS === "android"
        ? await LegacyMediaLibrary.getAssetContentUriAsync(source.assetId)
        : await new MediaLibrary.Asset(source.assetId).getUri();
  const normalized = normalizeLocalArtworkUri(uri);
  return /^(file|content):\/\//i.test(normalized) ? normalized : null;
}
