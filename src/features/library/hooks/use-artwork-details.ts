import { Image } from "expo-image";
import { useEffect, useState } from "react";
import palette from "@/theme/palette.json";
import { ARTWORK_DETAILS_CACHE_LIMIT } from "../constants/artwork";
import { getLibraryArtwork } from "../services/library-artwork";
import type { ArtworkSource } from "@/features/player/playback-types";
import { artworkSourceKey } from "../utils/artwork-source";
import { artworkFallbackIndex, thumbhashArtworkColor } from "../utils/artwork-colors";

type ArtworkDetails = {
  key: string;
  uri: string | null;
  color: string | null;
};

const colors = new Map<string, Promise<string | null>>();

function getArtworkColor(uri: string): Promise<string | null> {
  const cached = colors.get(uri);
  if (cached) return cached;

  const request = (async () => {
    if (process.env.EXPO_OS === "web") return null;
    const image = await Image.loadAsync({ uri }, { maxWidth: 100, maxHeight: 100 });
    const hash = await Image.generateThumbhashAsync(image);
    return thumbhashArtworkColor(hash);
  })().catch((error: unknown) => {
    console.warn("Could not derive a color from track artwork.", error);
    colors.delete(uri);
    return null;
  });
  colors.set(uri, request);
  if (colors.size > ARTWORK_DETAILS_CACHE_LIMIT) {
    colors.delete(colors.keys().next().value!);
  }
  return request;
}

export function useArtworkDetails(
  identity?: string,
  source?: ArtworkSource,
  enabled = true,
) {
  const [result, setResult] = useState<ArtworkDetails | null>(null);
  const sourceKey = artworkSourceKey(source);

  useEffect(() => {
    if (!enabled || !source || !sourceKey) return;
    let mounted = true;
    void getLibraryArtwork(source)
      .then(async (uri) => {
        if (mounted) setResult({ key: sourceKey, uri, color: null });
        if (!uri) return;
        const color = await getArtworkColor(uri);
        if (mounted) setResult({ key: sourceKey, uri, color });
      })
      .catch((error: unknown) => {
        console.warn("Could not load embedded track artwork.", error);
        if (mounted) setResult({ key: sourceKey, uri: null, color: null });
      });
    return () => {
      mounted = false;
    };
  }, [enabled, source, sourceKey]);

  if (!identity || !enabled) return null;
  const current = result?.key === sourceKey ? result : null;
  const fallbackColor =
    palette.artworkFallbacks[
      artworkFallbackIndex(identity, palette.artworkFallbacks.length)
    ].wave;
  return {
    artworkUri: current?.uri ?? null,
    color: current?.color ?? fallbackColor,
  };
}
