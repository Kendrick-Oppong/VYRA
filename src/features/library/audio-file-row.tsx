import Ionicons from "@expo/vector-icons/Ionicons";
import { Text, View } from "react-native";

type AudioFileRowProps = {
  title: string;
  subtitle: string;
};

export function AudioFileRow({ title, subtitle }: AudioFileRowProps) {
  return (
    <View className="flex-row items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3 dark:border-border-dark dark:bg-surface-dark">
      <View className="h-10 w-10 items-center justify-center rounded-xl bg-elevated dark:bg-elevated-dark">
        <Ionicons
          name="musical-notes"
          size={18}
          className="text-accent dark:text-accent-dark"
        />
      </View>
      <View className="min-w-0 flex-1 gap-0.5">
        <Text
          selectable
          numberOfLines={1}
          className="font-display text-sm font-bold text-ink dark:text-ink-dark"
        >
          {title}
        </Text>
        <Text
          numberOfLines={1}
          className="font-sans text-xs text-secondary dark:text-secondary-dark"
        >
          {subtitle}
        </Text>
      </View>
    </View>
  );
}
