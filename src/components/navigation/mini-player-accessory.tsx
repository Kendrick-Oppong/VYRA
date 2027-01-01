import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { Link } from "expo-router";
import { useRef } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { useShallow } from "zustand/react/shallow";
import { LibraryArtwork } from "@/features/library/components/library-artwork";
import { useArtworkDetails } from "@/features/library/hooks/use-artwork-details";
import { mixArtworkColor } from "@/features/library/utils/artwork-colors";
import { splitTrackSubtitle } from "@/features/library/utils/track-labels";
import { usePlaybackActions } from "@/features/player/playback-provider";
import {
  selectIsFavorite,
  selectMiniPlayerState,
  selectPlaybackProgress,
  selectToggleFavorite,
  useAppStore,
} from "@/store";
import palette from "@/theme/palette.json";
import { useAppColorScheme } from "@/theme/use-app-color-scheme";

function MiniPlayerProgress({ color, trackColor }: { color: string; trackColor: string }) {
  const width = useRef(0);
  const { currentTime, duration } = useAppStore(
    useShallow(selectPlaybackProgress),
  );
  const { seekTo } = usePlaybackActions();
  const progress = duration > 0 ? Math.max(0, Math.min(1, currentTime / duration)) : 0;

  return (
    <Pressable
      accessibilityRole="adjustable"
      accessibilityLabel="Playback progress"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100), text: `${Math.floor(progress * 100)} percent` }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={({ nativeEvent }) => {
        if (nativeEvent.actionName === "increment") void seekTo(currentTime + 10);
        if (nativeEvent.actionName === "decrement") void seekTo(currentTime - 10);
      }}
      onLayout={(event) => { width.current = event.nativeEvent.layout.width; }}
      onPress={(event) => {
        if (width.current > 0 && duration > 0) void seekTo(event.nativeEvent.locationX / width.current * duration);
      }}
      style={{ position: "absolute", top: 0, left: 0, right: 0, height: 10, zIndex: 1 }}
    >
      <View pointerEvents="none" style={{ height: 2, backgroundColor: trackColor }}>
        <View style={{ height: 2, width: `${progress * 100}%`, backgroundColor: color }} />
      </View>
    </Pressable>
  );
}

export function MiniPlayerAccessory() {
  const dark = useAppColorScheme() === "dark";
  const theme = dark ? palette.dark : palette.light;
  const { track, playing, buffering, hasNext } = useAppStore(
    useShallow(selectMiniPlayerState),
  );
  const favorite = useAppStore(selectIsFavorite(track?.id));
  const toggleFavorite = useAppStore(selectToggleFavorite);
  const { togglePlayback, skipNext } = usePlaybackActions();
  const color = useArtworkDetails(track?.id, track?.artworkSource)?.color;
  const accent = color ? mixArtworkColor(color, theme.text, dark ? 0.48 : 0.58) : theme.accent;

  if (!track) return null;

  return (
    <View style={{ width: "100%", backgroundColor: theme.surface }}>
      <LinearGradient
        pointerEvents="none"
        colors={[color ? mixArtworkColor(theme.surface, color, dark ? 0.13 : 0.07) : theme.surface, theme.surface]}
        start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }}
        style={StyleSheet.absoluteFill}
      />
      <MiniPlayerProgress color={accent} trackColor={theme.border} />
      <View className="min-h-[66px] flex-row items-center px-3 py-2">
        <Link href="/now-playing" asChild>
          <Pressable accessibilityRole="button" accessibilityLabel={`Open player for ${track.title}`}
            className="min-w-0 flex-1 flex-row items-center gap-3 active:opacity-75">
            <LibraryArtwork source={track.artworkSource} identity={track.id} size={48} />
            <View className="min-w-0 flex-1 gap-0.5">
              <Text numberOfLines={1} className="font-display text-base font-semibold" style={{ color: theme.text }}>
                {track.title}
              </Text>
              <Text numberOfLines={1} className="font-sans text-sm" style={{ color: theme.secondary }}>
                {splitTrackSubtitle(track.subtitle).description}
              </Text>
            </View>
          </Pressable>
        </Link>
        <View className="ml-1 flex-row items-center">
          <Pressable accessibilityRole="button" accessibilityLabel={favorite ? "Remove from favorites" : "Save to favorites"}
            accessibilityState={{ selected: favorite }} onPress={() => toggleFavorite(track.id)}
            className="h-11 w-11 items-center justify-center active:opacity-70">
            <Ionicons name={favorite ? "heart" : "heart-outline"} size={23} color={favorite ? accent : theme.secondary} />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={playing ? "Pause playback" : "Start playback"}
            disabled={buffering} onPress={() => void togglePlayback()}
            className="h-11 w-11 items-center justify-center active:opacity-75"
            style={{ borderRadius: 14, backgroundColor: theme.text }}>
            {buffering ? <ActivityIndicator color={theme.canvas} /> : (
              <Ionicons name={playing ? "pause" : "play"} size={24} color={theme.canvas} />
            )}
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Next track"
            accessibilityState={{ disabled: !hasNext }} disabled={!hasNext} onPress={() => void skipNext()}
            className="h-11 w-11 items-center justify-center active:opacity-70">
            <Ionicons name="play-skip-forward-outline" size={24} color={hasNext ? theme.secondary : theme.muted} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}
