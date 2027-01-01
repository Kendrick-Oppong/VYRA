import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { View, StyleSheet } from "react-native";
import { selectCurrentTrack, useAppStore } from "@/store";
import palette from "@/theme/palette.json";
import { useAppColorScheme } from "@/theme/use-app-color-scheme";
import { ARTWORK_BACKDROP_BLUR_RADIUS, ARTWORK_BACKDROP_OPACITY } from "../constants/artwork";
import { useArtworkDetails } from "../hooks/use-artwork-details";
import { artworkColorWithOpacity, mixArtworkColor } from "../utils/artwork-colors";

export function ArtworkBackdrop() {
  const track = useAppStore(selectCurrentTrack);
  const details = useArtworkDetails(track?.id, track?.artworkSource);
  const dark = useAppColorScheme() === "dark";
  const theme = dark ? palette.dark : palette.light;
  const color = details?.color ?? theme.canvas;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {details?.artworkUri ? (
        <Image
          source={{ uri: details.artworkUri }}
          contentFit="cover"
          blurRadius={ARTWORK_BACKDROP_BLUR_RADIUS}
          cachePolicy="memory-disk"
          transition={250}
          style={[
            StyleSheet.absoluteFill,
            { opacity: ARTWORK_BACKDROP_OPACITY },
          ]}
        />
      ) : null}
      <LinearGradient
        colors={[
          artworkColorWithOpacity(
            mixArtworkColor(theme.canvas, color, dark ? 0.12 : 0.08),
            dark ? 0.26 : 0.3,
          ),
          artworkColorWithOpacity(theme.canvas, dark ? 0.76 : 0.78),
          theme.canvas,
        ]}
        locations={[0, 0.58, 1]}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}
