import * as MediaLibrary from "expo-media-library";
import type { ArtworkSource } from "@/features/player/playback-types";

export function artworkSourceKey(source?: ArtworkSource): string | null {
  if (!source) return null;
  return source.type === "uri"
    ? `uri:${source.uri}`
    : `device-asset:${source.assetId}`;
}

export async function resolveArtworkSource(
  source: ArtworkSource,
): Promise<string | null> {
  const uri =
    source.type === "uri"
      ? source.uri
      : await new MediaLibrary.Asset(source.assetId).getUri();
  return /^(file|content):\/\//i.test(uri) ? uri : null;
}
