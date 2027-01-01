import { Image } from "expo-image";
import { memo, useEffect, useState } from "react";
import { View } from "react-native";
import type { ArtworkSource } from "@/features/player/playback-types";
import { LIBRARY_ARTWORK_FALLBACKS } from "../constants/artwork";
import { getLibraryArtwork } from "../services/library-artwork";
import { artworkFallbackIndex } from "../utils/artwork-colors";
import { artworkSourceKey } from "../utils/artwork-source";

function fallbackFor(identity: string) {
  return LIBRARY_ARTWORK_FALLBACKS[
    artworkFallbackIndex(identity, LIBRARY_ARTWORK_FALLBACKS.length)
  ];
}

function ArtworkImage({ source, identity, size }: { source?: ArtworkSource; identity: string; size: number }) {
  const [artwork, setArtwork] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const fallback = fallbackFor(identity);
  const borderRadius = size > 100 ? 24 : 12;

  useEffect(() => {
    let mounted = true;
    if (source) {
      void getLibraryArtwork(source)
        .then((uri) => {
          if (mounted) setArtwork(uri);
        })
        .catch((error: unknown) => {
          console.warn("Could not load library thumbnail artwork.", error);
          if (mounted) setArtwork(null);
        });
    }
    return () => { mounted = false; };
  }, [source]);

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      className="overflow-hidden rounded-xl bg-elevated dark:bg-elevated-dark"
      style={{ width: size, height: size, borderRadius }}
    >
      <Image
        source={artwork && !failed ? { uri: artwork } : fallback}
        placeholder={fallback}
        contentFit="cover"
        placeholderContentFit="cover"
        recyclingKey={identity}
        cachePolicy="memory"
        transition={150}
        onError={() => setFailed(true)}
        style={{ width: "100%", height: "100%", borderRadius }}
      />
    </View>
  );
}

export const LibraryArtwork = memo(function LibraryArtwork({
  source,
  identity,
  size = 52,
}: {
  source?: ArtworkSource;
  identity: string;
  size?: number;
}) {
  return (
    <ArtworkImage
      key={artworkSourceKey(source) ?? identity}
      source={source}
      identity={identity}
      size={size}
    />
  );
});
