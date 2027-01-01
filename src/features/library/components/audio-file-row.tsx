import Ionicons from "@expo/vector-icons/Ionicons";
import { memo } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { usePlaybackActions } from "@/features/player/playback-provider";
import { usePlaybackStore } from "@/features/player/playback-store";
import type { LibraryTrack } from "../types";
import palette from "@/theme/palette.json";
import { useAppColorScheme } from "@/theme/use-app-color-scheme";

type AudioFileRowProps = {
  track: LibraryTrack;
};

function AudioFileRowComponent({ track }: AudioFileRowProps) {
  const colorScheme = useAppColorScheme();
  const theme = colorScheme === "dark" ? palette.dark : palette.light;
  const { playTrack, togglePlayback } = usePlaybackActions();
  const isCurrentTrack = usePlaybackStore(
    (state) => state.currentTrack?.id === track.id,
  );
  const isPlaying = usePlaybackStore(
    (state) => state.currentTrack?.id === track.id && state.isPlaying,
  );
  const isLoading = usePlaybackStore(
    (state) =>
      state.requestedTrackId === track.id ||
      (state.currentTrack?.id === track.id && state.isBuffering),
  );
  const errorMessage = usePlaybackStore((state) =>
    state.errorTrackId === track.id ? state.errorMessage : null,
  );

  const handlePress = () => {
    if (isLoading) return;
    if (isCurrentTrack) {
      void togglePlayback();
    } else {
      void playTrack(track);
    }
  };

  return (
    <View className="gap-2">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${isPlaying ? "Pause" : "Play"} ${track.title}`}
        accessibilityState={{
          selected: isCurrentTrack,
          busy: isLoading,
        }}
        disabled={isLoading}
        className="min-h-[72px] flex-row items-center gap-3 border-b border-border px-1 py-3 active:opacity-75 disabled:opacity-60 dark:border-border-dark"
        onPress={handlePress}
      >
        <View className="h-12 w-12 items-center justify-center rounded-xl bg-elevated dark:bg-elevated-dark">
          <Ionicons
            name={track.source === "imported" ? "download-outline" : "musical-notes"}
            size={20}
            className="text-accent dark:text-accent-dark"
          />
        </View>
        <View className="min-w-0 flex-1 gap-0.5">
          <Text
            selectable
            numberOfLines={1}
            className="font-display text-sm font-bold text-ink dark:text-ink-dark"
          >
            {track.title}
          </Text>
          <Text
            numberOfLines={1}
            className="font-sans text-xs text-secondary dark:text-secondary-dark"
          >
            {track.subtitle}
          </Text>
        </View>
        <View className="h-10 w-10 items-center justify-center rounded-full bg-accent/10 dark:bg-accent-dark/10">
          {isLoading ? (
            <ActivityIndicator size="small" color={theme.accent} />
          ) : (
            <Ionicons
              name={isPlaying ? "pause" : "play"}
              size={19}
              className="text-accent dark:text-accent-dark"
            />
          )}
        </View>
      </Pressable>
      {errorMessage ? (
        <Text
          selectable
          accessibilityRole="alert"
          className="px-2 font-sans text-sm leading-5 text-secondary dark:text-secondary-dark"
        >
          {errorMessage}
        </Text>
      ) : null}
    </View>
  );
}

function areAudioFileRowsEqual(
  previous: AudioFileRowProps,
  next: AudioFileRowProps,
) {
  return (
    previous.track.id === next.track.id &&
    previous.track.title === next.track.title &&
    previous.track.subtitle === next.track.subtitle &&
    previous.track.source === next.track.source
  );
}

export const AudioFileRow = memo(AudioFileRowComponent, areAudioFileRowsEqual);
