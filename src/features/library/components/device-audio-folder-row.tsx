import Ionicons from "@expo/vector-icons/Ionicons";
import { memo } from "react";
import { Pressable, Text, View } from "react-native";
import palette from "@/theme/palette.json";
import { useAppColorScheme } from "@/theme/use-app-color-scheme";
import type { DeviceAudioFolder } from "../types";

export const DeviceAudioFolderRow = memo(function DeviceAudioFolderRow({
  folder,
  excluded,
  onToggle,
}: {
  folder: DeviceAudioFolder;
  excluded: boolean;
  onToggle: (folderId: string) => void;
}) {
  const theme = useAppColorScheme() === "dark" ? palette.dark : palette.light;

  return (
    <View className="min-h-[78px] flex-row items-center gap-3 rounded-2xl border border-border bg-surface px-4 dark:border-border-dark dark:bg-surface-dark">
      <View
        className={`h-11 w-11 items-center justify-center rounded-xl ${
          excluded ? "bg-elevated dark:bg-elevated-dark" : "bg-accent/10 dark:bg-accent-dark/10"
        }`}
      >
        <Ionicons
          name={excluded ? "folder-open-outline" : "folder-outline"}
          size={21}
          color={excluded ? theme.muted : theme.accent}
        />
      </View>
      <View className="min-w-0 flex-1 gap-1">
        <Text
          numberOfLines={1}
          className={`font-display text-sm font-semibold ${
            excluded ? "text-secondary dark:text-secondary-dark" : "text-ink dark:text-ink-dark"
          }`}
        >
          {folder.name}
        </Text>
        <Text className="font-sans text-xs text-secondary dark:text-secondary-dark">
          {folder.trackCount} {folder.trackCount === 1 ? "audio file" : "audio files"} · {excluded ? "Excluded" : "Included"}
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${excluded ? "Include" : "Exclude"} ${folder.name}`}
        accessibilityState={{ selected: excluded }}
        hitSlop={6}
        onPress={() => onToggle(folder.id)}
        className={`min-h-10 min-w-16 items-center justify-center rounded-xl px-3 active:opacity-70 ${
          excluded ? "bg-elevated dark:bg-elevated-dark" : "bg-accent/10 dark:bg-accent-dark/10"
        }`}
      >
        <Text
          className={`font-display text-xs font-semibold ${
            excluded ? "text-secondary dark:text-secondary-dark" : "text-accent dark:text-accent-dark"
          }`}
        >
          {excluded ? "Include" : "Exclude"}
        </Text>
      </Pressable>
    </View>
  );
});
