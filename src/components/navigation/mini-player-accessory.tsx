import { Link } from "expo-router";
import { NativeTabs } from "expo-router/native-tabs";
import { Pressable, Text, View } from "react-native";

export function MiniPlayerAccessory() {
  const placement = NativeTabs.BottomAccessory.usePlacement();

  return (
    <Link href="/now-playing" asChild>
      <Pressable
        accessibilityLabel="Open the Sonora player"
        accessibilityRole="button"
        className="mx-3 my-2 min-h-[58px] flex-row items-center gap-3 rounded-[20px] border border-border bg-surface px-3.5 active:opacity-75 dark:border-border-dark dark:bg-surface-dark"
      >
        <View className="h-10 w-10 items-center justify-center rounded-[14px] bg-accent-soft dark:bg-accent-soft-dark">
          <Text className="font-display text-lg font-bold text-accent dark:text-accent-dark">
            S
          </Text>
        </View>
        <View className="min-w-0 flex-1 gap-0.5">
          <Text
            className="font-display text-sm font-semibold text-ink dark:text-ink-dark"
            numberOfLines={1}
          >
            Your player
          </Text>
          <Text
            className="font-sans text-xs text-muted dark:text-muted-dark"
            numberOfLines={1}
          >
            {placement === "inline"
              ? "Open Now Playing"
              : "Nothing playing yet"}
          </Text>
        </View>
        {placement !== "inline" && (
          <Text className="font-medium text-sm text-accent dark:text-accent-dark">
            Open
          </Text>
        )}
      </Pressable>
    </Link>
  );
}
