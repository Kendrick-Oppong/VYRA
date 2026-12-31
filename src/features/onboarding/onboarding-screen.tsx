import Ionicons from "@expo/vector-icons/Ionicons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, Stack } from "expo-router";
import { useEffect, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Pressable,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { OnboardingArtworkWall } from "@/features/onboarding/onboarding-artwork-wall";
import { OnboardingStepContent } from "@/features/onboarding/onboarding-step-content";
import type { OnboardingStep } from "@/features/onboarding/onboarding-types";
import palette from "@/theme/palette.json";
import { useAppColorScheme } from "@/theme/use-app-color-scheme";

const GAP = 12;
const TOP_FADE = 36;
const BOTTOM_FADE = 80;

export default function OnboardingScreen() {
  const { width } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const colorScheme = useAppColorScheme();
  const theme = colorScheme === "dark" ? palette.dark : palette.light;
  const [step, setStep] = useState<OnboardingStep>("welcome");
  const [animate, setAnimate] = useState(false);
  const [entrance] = useState(() => new Animated.Value(0));
  const size = (width * 1.25 - GAP * 2) / 3;

  useEffect(() => {
    let cancelled = false;

    AccessibilityInfo.isReduceMotionEnabled().then((reduceMotion) => {
      if (cancelled) return;
      if (reduceMotion) {
        entrance.setValue(1);
        return;
      }

      entrance.setValue(0);
      setAnimate(true);
      Animated.timing(entrance, {
        toValue: 1,
        duration: step === "welcome" ? 900 : 420,
        delay: step === "welcome" ? 200 : 0,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    });

    return () => {
      cancelled = true;
    };
  }, [entrance, step]);

  const isWelcome = step === "welcome";
  const previousStep =
    step === "library"
      ? "sonicLab"
      : step === "sonicLab"
        ? "lyrics"
        : step === "lyrics"
          ? "playback"
          : "welcome";
  const isLastStep = step === "library";

  return (
    <View className="flex-1 bg-canvas dark:bg-canvas-dark">
      <Stack.Screen options={{ headerShown: false }} />

      <View className="flex-1 overflow-hidden">
        <OnboardingArtworkWall width={width} size={size} animate={animate} />

        <LinearGradient
          pointerEvents="none"
          colors={[`${theme.canvas}D1`, `${theme.canvas}D1`, `${theme.canvas}00`]}
          locations={[0, 0.12, 1]}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: top + TOP_FADE,
          }}
        />

        <LinearGradient
          pointerEvents="none"
          colors={[`${theme.canvas}00`, `${theme.canvas}99`, theme.canvas]}
          locations={[0, 0.6, 1]}
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: BOTTOM_FADE,
          }}
        />
      </View>

      <View
        className="absolute left-5 right-5 flex-row items-center justify-between"
        style={{ top: top + 8 }}
      >
        <View className="min-h-11 flex-row items-center gap-2.5 rounded-full bg-canvas py-1 pl-1 pr-4 dark:bg-canvas-dark">
          <Image
            source={require("../../../assets/images/icon.png")}
            contentFit="cover"
            style={{ width: 36, height: 36, borderRadius: 18 }}
          />
          <Text className="font-display text-sm font-bold tracking-[0.2em] text-ink dark:text-ink-dark">
            VYRA
          </Text>
        </View>
        {!isWelcome ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to previous step"
            className="min-h-11 flex-row items-center gap-1 rounded-full bg-canvas px-4 active:opacity-70 dark:bg-canvas-dark"
            onPress={() => setStep(previousStep)}
          >
            <Ionicons name="chevron-back" size={16} color={theme.text} />
            <Text className="font-sans text-sm font-medium text-ink dark:text-ink-dark">
              Back
            </Text>
          </Pressable>
        ) : (
          <Pressable
            accessibilityRole="button"
            className="min-h-11 justify-center rounded-full bg-canvas px-4 active:opacity-70 dark:bg-canvas-dark"
            onPress={() => router.replace("/(tabs)/home")}
          >
            <Text className="font-sans text-sm font-medium text-ink dark:text-ink-dark">
              Skip
            </Text>
          </Pressable>
        )}
      </View>

      <Animated.View
        style={{
          opacity: entrance,
          transform: [
            {
              translateY: entrance.interpolate({
                inputRange: [0, 1],
                outputRange: [24, 0],
              }),
            },
          ],
        }}
      >
        <View
          className="gap-7 px-6 pt-2"
          style={{ paddingBottom: Math.max(bottom, 16) }}
        >
          <OnboardingStepContent step={step} theme={theme} />

          <View className="gap-4">
            <View className="flex-row justify-center gap-2">
              {(["welcome", "playback", "lyrics", "sonicLab", "library"] as const).map((item) => (
                <View
                  key={item}
                  className={`h-1.5 rounded-full ${item === step ? "w-7 bg-accent dark:bg-accent-dark" : "w-1.5 bg-border dark:bg-border-dark"}`}
                />
              ))}
            </View>
            <Pressable
              accessibilityRole="button"
              className="min-h-[56px] items-center justify-center rounded-full bg-accent px-5 active:scale-[0.98] active:opacity-90 dark:bg-accent-dark"
              onPress={() =>
                isLastStep
                  ? router.replace("/(tabs)/home")
                  : setStep(
                      step === "welcome"
                        ? "playback"
                        : step === "playback"
                          ? "lyrics"
                          : step === "lyrics"
                            ? "sonicLab"
                            : "library",
                    )
              }
            >
              <Text className="font-display text-lg font-bold text-accent-contrast dark:text-accent-contrast-dark">
                {isLastStep ? "Start listening" : "Continue"}
              </Text>
            </Pressable>
          </View>
        </View>
      </Animated.View>
    </View>
  );
}
