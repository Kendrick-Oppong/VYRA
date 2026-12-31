import { Redirect, router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { AppLaunchScreen } from "@/components/app-launch-screen";
import { hasCompletedOnboarding } from "@/features/onboarding/onboarding-storage";

type EntryState =
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "ready"; destination: "/onboarding" | "/(tabs)/home" };

export default function IndexRoute() {
  const [attempt, setAttempt] = useState(0);
  const [entryState, setEntryState] = useState<EntryState>({ kind: "loading" });

  useEffect(() => {
    let isCurrent = true;

    void hasCompletedOnboarding()
      .then((completed) => {
        if (isCurrent) {
          setEntryState({
            kind: "ready",
            destination: completed ? "/(tabs)/home" : "/onboarding",
          });
        }
      })
      .catch((error: unknown) => {
        console.error("Could not load onboarding state", error);
        if (isCurrent) setEntryState({ kind: "error" });
      });

    return () => {
      isCurrent = false;
    };
  }, [attempt]);

  if (entryState.kind === "loading") {
    return <AppLaunchScreen />;
  }

  if (entryState.kind === "error") {
    return (
      <View className="flex-1 items-center justify-center gap-4 bg-canvas px-6 dark:bg-canvas-dark">
        <Text
          accessibilityRole="alert"
          className="text-center font-display text-xl font-bold text-ink dark:text-ink-dark"
        >
          We couldn&apos;t load your setup.
        </Text>
        <Pressable
          accessibilityRole="button"
          className="min-h-[52px] items-center justify-center rounded-full bg-accent px-6 active:opacity-80 dark:bg-accent-dark"
          onPress={() => router.replace("/onboarding")}
        >
          <Text className="font-display text-base font-bold text-accent-contrast dark:text-accent-contrast-dark">
            Continue to setup
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          className="min-h-11 justify-center px-4 active:opacity-70"
          onPress={() => {
            setEntryState({ kind: "loading" });
            setAttempt((value) => value + 1);
          }}
        >
          <Text className="font-sans text-sm font-medium text-secondary dark:text-secondary-dark">
            Try again
          </Text>
        </Pressable>
      </View>
    );
  }

  return <Redirect href={entryState.destination} />;
}
