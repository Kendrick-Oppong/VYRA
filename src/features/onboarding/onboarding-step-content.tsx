import Ionicons from "@expo/vector-icons/Ionicons";
import { Image } from "expo-image";
import { Text, View } from "react-native";
import { ONBOARDING_COVERS, type OnboardingStep } from "@/constants/onboarding";
import palette from "@/theme/palette.json";
import LibraryAccessPanel from "../library/library-access-panel";
import { SonicLabStep } from "./sonic-lab-step";

type Theme = typeof palette.dark;
type OnboardingContentStep = Exclude<OnboardingStep, "ready">;

export function OnboardingStepContent({
  step,
  theme,
}: {
  step: OnboardingContentStep;
  theme: Theme;
}) {
  if (step === "welcome") {
    return (
      <View className="gap-3">
        <Text className="font-display text-xs font-bold uppercase tracking-[0.2em] text-accent dark:text-accent-dark">
          A more personal listening space
        </Text>
        <Text className="font-display text-[24px] font-bold leading-[27px] text-ink dark:text-ink-dark">
          Music should look as good as it sounds.
        </Text>
        <Text className="font-sans text-base leading-6 text-secondary dark:text-secondary-dark">
          Your music, your atmosphere. Settle in with rich artwork, immersive
          playback, and thoughtful tools made for listening.
        </Text>
      </View>
    );
  }

  if (step === "lyrics") {
    return (
      <View className="gap-5">
        <View className="gap-3 rounded-[26px] border border-border bg-surface p-5 dark:border-border-dark dark:bg-surface-dark">
          <Text className="font-sans text-sm font-medium text-muted dark:text-muted-dark">
            Warm clay holds the evening sun
          </Text>
          <Text className="font-display text-xl font-bold leading-7 text-accent dark:text-accent-dark">
            Turning amber into something new
          </Text>
          <Text className="font-sans text-sm font-medium text-muted dark:text-muted-dark">
            Stay until the horizon cools
          </Text>
          <View className="mt-1 border-t border-border pt-3 dark:border-border-dark">
            <Text className="font-sans text-xs text-secondary dark:text-secondary-dark">
              Synced lyrics · Plain text · Translation
            </Text>
          </View>
        </View>
        <View className="gap-3">
          <Text className="font-display text-xs font-bold uppercase tracking-[0.2em] text-accent dark:text-accent-dark">
            Lyrics that move with the music
          </Text>
          <Text className="font-display text-[24px] font-bold leading-[27px] text-ink dark:text-ink-dark">
            Find the words, right on time.
          </Text>
          <Text className="font-sans text-base leading-6 text-secondary dark:text-secondary-dark">
            Follow along, jump to a line, and keep lyrics close while you listen.
          </Text>
        </View>
      </View>
    );
  }

  if (step === "sonicLab") {
    return <SonicLabStep theme={theme} />;
  }

  if (step === "library") {
    return <LibraryAccessPanel mode="onboarding" />;
  }

  return (
    <View className="gap-5">
      <View className="gap-4 rounded-[26px] border border-border bg-surface p-4 dark:border-border-dark dark:bg-surface-dark">
        <View className="flex-row items-center gap-3">
          <Image
            source={ONBOARDING_COVERS[0]}
            contentFit="cover"
            accessibilityLabel="Amber Horizon album cover"
            style={{ width: 72, height: 72, borderRadius: 16 }}
          />
          <View className="min-w-0 flex-1 gap-0.5">
            <Text
              className="font-display text-base font-bold text-ink dark:text-ink-dark"
              numberOfLines={1}
            >
              Accralate
            </Text>
            <Text
              className="font-sans text-sm text-secondary dark:text-secondary-dark"
              numberOfLines={1}
            >
              Kevin MacLeod
            </Text>
            <Text
              className="font-sans text-xs text-muted dark:text-muted-dark"
              numberOfLines={1}
            >
              Amber Horizon
            </Text>
          </View>
          <Ionicons name="heart-outline" size={21} color={theme.accent} />
        </View>

        <View className="gap-1.5">
          <View className="h-1.5 overflow-hidden rounded-full bg-elevated dark:bg-elevated-dark">
            <View className="h-full w-[42%] rounded-full bg-accent dark:bg-accent-dark" />
          </View>
          <View className="flex-row justify-between">
            <Text className="font-sans text-[11px] text-muted dark:text-muted-dark">
              1:18
            </Text>
            <Text className="font-sans text-[11px] text-muted dark:text-muted-dark">
              3:05
            </Text>
          </View>
        </View>

        <View className="flex-row items-center justify-center gap-9">
          <Ionicons name="play-skip-back" size={21} color={theme.secondary} />
          <View className="h-12 w-12 items-center justify-center rounded-full bg-ink dark:bg-ink-dark">
            <Ionicons name="play" size={20} color={theme.canvas} />
          </View>
          <Ionicons name="play-skip-forward" size={21} color={theme.secondary} />
        </View>
      </View>

      <View className="gap-3">
        <Text className="font-display text-xs font-bold uppercase tracking-[0.2em] text-accent dark:text-accent-dark">
          Immersive playback
        </Text>
        <Text className="font-display text-[24px] font-bold leading-[27px] text-ink dark:text-ink-dark">
          Every album shapes the room.
        </Text>
        <Text className="font-sans text-base leading-6 text-secondary dark:text-secondary-dark">
          Let artwork set the mood, with expressive player views and tactile
          controls always close by.
        </Text>
      </View>
    </View>
  );
}
