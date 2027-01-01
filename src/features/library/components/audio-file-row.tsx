import { usePlaybackActions } from "@/features/player/playback-provider";
import palette from "@/theme/palette.json";
import { useAppColorScheme } from "@/theme/use-app-color-scheme";
import Ionicons from "@expo/vector-icons/Ionicons";
import { memo } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useShallow } from "zustand/react/shallow";
import { selectPlaybackRow, useAppStore } from "@/store";
import { useArtworkDetails } from "../hooks/use-artwork-details";
import type { LibraryTrack } from "../types";
import { mixArtworkColor } from "../utils/artwork-colors";
import { splitTrackSubtitle } from "../utils/track-labels";
import { LibraryArtwork } from "./library-artwork";

type AudioFileRowProps = {
  track: LibraryTrack;
  queue: readonly LibraryTrack[];
  menuSelected: boolean;
  loadArtwork: boolean;
  onOpenMenu: (track: LibraryTrack) => void;
};

function AudioFileRowComponent({
  track,
  queue,
  menuSelected,
  loadArtwork,
  onOpenMenu,
}: AudioFileRowProps) {
  const dark = useAppColorScheme() === "dark";
  const theme = dark ? palette.dark : palette.light;
  const { playTrack, togglePlayback } = usePlaybackActions();
  const { isCurrentTrack, isPlaying, isLoading, errorMessage } =
    useAppStore(
      useShallow(selectPlaybackRow(track.id)),
    );
  const highlighted = isCurrentTrack || menuSelected;
  const color = useArtworkDetails(
    track.id,
    track.artworkSource,
    highlighted,
  )?.color;
  const { description } = splitTrackSubtitle(track.subtitle);
  const detail = description;
  const backgroundColor = color
    ? mixArtworkColor(theme.surface, color, dark ? 0.2 : 0.1)
    : undefined;
  const accent = color
    ? mixArtworkColor(color, theme.text, dark ? 0.48 : 0.58)
    : theme.accent;

  const handlePress = () => {
    if (isLoading) return;
    if (isCurrentTrack) void togglePlayback();
    else void playTrack(track, queue);
  };

  return (
    <View>
      <View
        style={[
          styles.row,
          highlighted && {
            backgroundColor: backgroundColor ?? theme.accentSoft,
            borderColor: mixArtworkColor(color ?? theme.accent, theme.border, 0.64),
          },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${isPlaying ? "Pause" : "Play"} ${track.title}`}
          accessibilityState={{ selected: isCurrentTrack, busy: isLoading }}
          disabled={isLoading}
          className="min-w-0 flex-1 flex-row items-center gap-3 active:opacity-75"
          onPress={handlePress}
        >
          <View>
            <LibraryArtwork
              source={
                loadArtwork || highlighted ? track.artworkSource : undefined
              }
              identity={track.id}
              size={56}
            />
            {isCurrentTrack ? (
              <View
                pointerEvents="none"
                className="absolute inset-0 items-center justify-center rounded-xl"
                style={{ backgroundColor: theme.scrim, borderRadius: 14 }}
              >
                {isLoading ? (
                  <ActivityIndicator color={accent} size="small" />
                ) : (
                  <Ionicons
                    name={isPlaying ? "pause" : "play"}
                    size={21}
                    color={accent}
                  />
                )}
              </View>
            ) : null}
          </View>
          <View className="min-w-0 flex-1 gap-1">
            <Text
              numberOfLines={1}
              className="font-display text-[15px] font-semibold"
              style={{ color: highlighted ? accent : theme.text }}
            >
              {track.title}
            </Text>
            <Text
              numberOfLines={1}
              className="font-sans text-[13px]"
              style={{ color: theme.secondary }}
            >
              {detail}
            </Text>
          </View>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`More options for ${track.title}`}
          onPress={() => onOpenMenu(track)}
          className="ml-1 h-10 w-10 items-center justify-center rounded-xl active:opacity-65"
          style={{ backgroundColor: menuSelected ? theme.glassSurface : "transparent" }}
        >
          <Ionicons
            name="ellipsis-vertical"
            size={20}
            color={highlighted ? accent : theme.secondary}
          />
        </Pressable>
      </View>
      {!highlighted ? (
        <View
          style={{
            height: StyleSheet.hairlineWidth,
            backgroundColor: theme.border,
            marginHorizontal: 8,
          }}
        />
      ) : null}
      {errorMessage ? (
        <Text
          accessibilityRole="alert"
          className="px-2 py-1 font-sans text-sm"
          style={{ color: theme.secondary }}
        >
          {errorMessage}
        </Text>
      ) : null}
    </View>
  );
}

export const AudioFileRow = memo(AudioFileRowComponent);

const styles = StyleSheet.create({
  row: {
    minHeight: 78,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 6,
    paddingVertical: 6,
    borderRadius: 10,
    overflow: "hidden",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "transparent",
  },
});
