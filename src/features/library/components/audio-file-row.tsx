import Ionicons from "@expo/vector-icons/Ionicons";
import { memo } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useShallow } from "zustand/react/shallow";
import { usePlaybackActions } from "@/features/player/playback-provider";
import { usePlaybackStore } from "@/features/player/playback-store";
import type { LibraryTrack } from "../types";
import { LibraryArtwork } from "./library-artwork";
import palette from "@/theme/palette.json";
import { useAppColorScheme } from "@/theme/use-app-color-scheme";

type AudioFileRowProps = {
  track: LibraryTrack;
};

function AudioFileRowComponent({ track }: AudioFileRowProps) {
  const colorScheme = useAppColorScheme();
  const theme = colorScheme === "dark" ? palette.dark : palette.light;
  const { playTrack, togglePlayback } = usePlaybackActions();
  const { isCurrentTrack, isPlaying, isLoading, errorMessage } = usePlaybackStore(
    useShallow((state) => {
      const isCurrentTrack = state.currentTrack?.id === track.id;
      return {
        isCurrentTrack,
        isPlaying: isCurrentTrack && state.isPlaying,
        isLoading: state.requestedTrackId === track.id || (isCurrentTrack && state.isBuffering),
        errorMessage: state.errorTrackId === track.id ? state.errorMessage : null,
      };
    }),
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
    <View className="gap-1">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${isPlaying ? "Pause" : "Play"} ${track.title}`}
        accessibilityState={{
          selected: isCurrentTrack,
          busy: isLoading,
        }}
        disabled={isLoading}
        className={`min-h-[68px] flex-row items-center gap-3 rounded-2xl px-2 py-2 active:opacity-75 disabled:opacity-60 ${isCurrentTrack ? "bg-accent/10 dark:bg-accent-dark/10" : ""}`}
        onPress={handlePress}
      >
        <LibraryArtwork />
        <View className="min-w-0 flex-1 gap-0.5">
          <Text
            numberOfLines={1}
            className={`font-display text-base font-semibold ${isCurrentTrack ? "text-accent dark:text-accent-dark" : "text-ink dark:text-ink-dark"}`}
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
        <View className="h-10 w-10 items-center justify-center rounded-full">
          {isLoading ? (
            <ActivityIndicator size="small" color={theme.accent} />
          ) : (
            <Ionicons
              name={isPlaying ? "pause" : "play"}
              size={19}
              color={isCurrentTrack ? theme.accent : theme.muted}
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
