import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { AppLaunchScreen } from "@/components/app-launch-screen";
import OnboardingScreen from "@/features/onboarding/onboarding-screen";
import { hasCompletedOnboarding } from "@/features/onboarding/onboarding-storage";

type OnboardingRouteState =
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "ready"; completed: boolean };

export default function OnboardingRoute() {
  const { replay } = useLocalSearchParams<{ replay?: string }>();
  const shouldReplay = replay === "true";
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<OnboardingRouteState>({
    kind: "loading",
  });

  useEffect(() => {
    if (shouldReplay) return;

    let isCurrent = true;

    void hasCompletedOnboarding()
      .then((completed) => {
        if (isCurrent) setState({ kind: "ready", completed });
      })
      .catch((error: unknown) => {
        console.error("Could not verify onboarding state", error);
        if (isCurrent) setState({ kind: "error" });
      });

    return () => {
      isCurrent = false;
    };
  }, [attempt, shouldReplay]);

  if (shouldReplay) return <OnboardingScreen />;
  if (state.kind === "loading") return <AppLaunchScreen />;
  if (state.kind === "ready" && state.completed) {
    return <Redirect href="/(tabs)/home" />;
  }
  if (state.kind === "ready") return <OnboardingScreen />;

  return (
    <View className="flex-1 items-center justify-center gap-4 bg-canvas px-6 dark:bg-canvas-dark">
      <Text
        accessibilityRole="alert"
        className="text-center font-display text-xl font-bold text-ink dark:text-ink-dark"
      >
        We couldn&apos;t verify your setup.
      </Text>
      <Pressable
        accessibilityRole="button"
        className="min-h-[52px] items-center justify-center rounded-full bg-accent px-6 active:opacity-80 dark:bg-accent-dark"
        onPress={() => {
          setState({ kind: "loading" });
          setAttempt((value) => value + 1);
        }}
      >
        <Text className="font-display text-base font-bold text-accent-contrast dark:text-accent-contrast-dark">
          Try again
        </Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        className="min-h-11 justify-center px-4 active:opacity-70"
        onPress={() =>
          router.replace({ pathname: "/onboarding", params: { replay: "true" } })
        }
      >
        <Text className="font-sans text-sm font-medium text-secondary dark:text-secondary-dark">
          Continue setup
        </Text>
      </Pressable>
    </View>
  );
}
