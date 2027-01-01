import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, Text, View } from "react-native";
import { selectIsFavorite, selectToggleFavorite, useAppStore } from "@/store";
import palette from "@/theme/palette.json";
import { useAppColorScheme } from "@/theme/use-app-color-scheme";
import { useArtworkDetails } from "../hooks/use-artwork-details";
import type { LibraryTrack } from "../types";
import { mixArtworkColor } from "../utils/artwork-colors";
import { splitTrackSubtitle } from "../utils/track-labels";
import { LibrarySheet } from "./library-sheet";

export function TrackActionsSheet({ track, onClose }: { track: LibraryTrack | null; onClose: () => void }) {
  const dark = useAppColorScheme() === "dark";
  const theme = dark ? palette.dark : palette.light;
  const color = useArtworkDetails(track?.id, track?.artworkSource, !!track)?.color;
  const favorite = useAppStore(selectIsFavorite(track?.id));
  const toggleFavorite = useAppStore(selectToggleFavorite);
  const accent = color ? mixArtworkColor(color, theme.text, dark ? 0.48 : 0.58) : theme.accent;

  return (
    <LibrarySheet title={track?.title ?? "Track options"}
      subtitle={track ? splitTrackSubtitle(track.subtitle).description : undefined}
      visible={!!track} onClose={onClose}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: favorite }}
        disabled={!track}
        onPress={() => {
          if (track) toggleFavorite(track.id);
        }}
        className="min-h-[56px] flex-row items-center gap-3 rounded-2xl px-2 active:opacity-70"
        style={{
          backgroundColor: favorite && color
            ? mixArtworkColor(theme.surface, color, dark ? 0.23 : 0.12)
            : undefined,
        }}
      >
        <View className="h-10 w-10 items-center justify-center rounded-xl"
          style={{ backgroundColor: theme.elevated }}>
          <Ionicons
            name={favorite ? "heart" : "heart-outline"}
            size={21}
            color={favorite ? accent : theme.secondary}
          />
        </View>
        <View className="flex-1 gap-0.5">
          <Text className="font-display text-base font-semibold" style={{ color: favorite ? accent : theme.text }}>
            {favorite ? "Remove from Favorites" : "Save to Favorites"}
          </Text>
          <Text className="font-sans text-xs" style={{ color: theme.secondary }}>
            {favorite ? "This track is saved in your favorites." : "Keep this track close at hand."}
          </Text>
        </View>
      </Pressable>
    </LibrarySheet>
  );
}
