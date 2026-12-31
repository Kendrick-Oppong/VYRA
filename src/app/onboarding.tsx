import { Image } from "expo-image";
import { router, Stack } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const COVER_COLUMNS = [
  [
    { image: require("../../assets/images/onboarding/amber-horizon.jpg"), label: "Amber Horizon" },
    { image: require("../../assets/images/onboarding/crimson-stage.jpg"), label: "Crimson Stage" },
  ],
  [
    { image: require("../../assets/images/onboarding/harbor-midnight.jpg"), label: "Harbor After Midnight" },
    { image: require("../../assets/images/onboarding/prism-studies.jpg"), label: "Prism Studies" },
  ],
  [
    { image: require("../../assets/images/onboarding/rain-glasshouse.jpg"), label: "Rain on the Glasshouse" },
    { image: require("../../assets/images/onboarding/travertine-chambers.jpg"), label: "Travertine Chambers" },
  ],
];

export default function OnboardingScreen() {
  return (
    <SafeAreaView className="flex-1 bg-canvas dark:bg-canvas-dark">
      <Stack.Screen options={{ headerShown: false }} />
      <View className="flex-1 justify-between px-6 pb-3 pt-2">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-2.5">
            <View className="h-9 w-9 items-center justify-center rounded-xl bg-accent-soft dark:bg-accent-soft-dark">
              <Text className="font-display text-lg font-bold text-accent dark:text-accent-dark">
                S
              </Text>
            </View>
            <Text className="font-display text-sm font-bold tracking-[0.2em] text-ink dark:text-ink-dark">
              SONORA
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            className="min-h-11 justify-center px-2"
            onPress={() => router.replace("/(tabs)/home")}
          >
              <Text className="font-sans text-sm font-medium text-muted dark:text-muted-dark">
                Skip
              </Text>
          </Pressable>
        </View>

        <View className="gap-7 py-6">
          <View className="flex-row gap-2.5">
            {COVER_COLUMNS.map((column, columnIndex) => (
              <View
                key={columnIndex}
                className="flex-1 gap-2.5"
                style={{ marginTop: columnIndex === 1 ? 16 : 0 }}
              >
                {column.map((cover) => (
                  <Image
                    key={cover.label}
                    source={cover.image}
                    contentFit="cover"
                    transition={350}
                    accessibilityLabel={cover.label}
                    style={{ aspectRatio: 1, width: "100%", borderRadius: 18 }}
                  />
                ))}
              </View>
            ))}
          </View>

          <View className="gap-3">
            <Text className="font-display text-xs font-bold uppercase tracking-[0.2em] text-accent dark:text-accent-dark">
              A more personal listening space
            </Text>
            <Text className="font-display text-[30px] font-bold leading-[40px] text-ink dark:text-ink-dark">
              Music should look as good as it sounds.
            </Text>
            <Text className="font-sans text-base leading-6 text-secondary dark:text-secondary-dark">
              Your music, your atmosphere. Settle in with rich artwork,
              immersive playback, and thoughtful tools made for listening.
            </Text>
          </View>
        </View>

        <View className="gap-4">
          <Pressable
            accessibilityRole="button"
            className="min-h-[58px] flex-row items-center justify-center rounded-2xl bg-accent px-5 active:opacity-80"
            onPress={() => router.replace("/(tabs)/home")}
          >
              <Text className="font-display text-base font-bold text-accent-contrast dark:text-accent-contrast-dark">
                Start listening
              </Text>
          </Pressable>
          <Text className="text-center font-sans text-xs text-muted dark:text-muted-dark">
            A calm, local-first music experience.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
