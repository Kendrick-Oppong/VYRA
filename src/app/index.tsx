import { ScrollView, Text, View } from "react-native";

export default function Index() {
  return (
    <ScrollView
      className="flex-1 bg-canvas dark:bg-canvas-dark"
      contentInsetAdjustmentBehavior="automatic"
    >
      <View className="gap-8 px-6 py-8">
        <View className="gap-3">
          <Text className="text-sm font-semibold uppercase tracking-[3px] text-muted dark:text-muted-dark">
            Your listening space
          </Text>
          <Text className="text-4xl font-bold leading-tight text-ink dark:text-ink-dark">
            Music that feels like yours.
          </Text>
          <Text className="text-base leading-6 text-muted dark:text-muted-dark">
            A home for the albums, artists, and playlists you love.
          </Text>
        </View>

        <View className="gap-3 rounded-3xl border border-black/5 bg-surface p-5 dark:border-white/10 dark:bg-surface-dark">
          <View className="h-1 w-10 rounded-full bg-accent dark:bg-accent-dark" />
          <Text className="text-lg font-semibold text-ink dark:text-ink-dark">
            A fresh foundation
          </Text>
          <Text className="text-sm leading-5 text-muted dark:text-muted-dark">
            Screens live in src/app. Shared UI belongs in src/components, and
            music-specific features can grow in src/features.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}
