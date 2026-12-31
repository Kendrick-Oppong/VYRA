import Ionicons from "@expo/vector-icons/Ionicons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, Stack } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  AccessibilityInfo,
  Animated,
  Easing,
  Pressable,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ONBOARDING_ARTWORK_GAP,
  ONBOARDING_BOTTOM_FADE,
  ONBOARDING_PROGRESS_STEPS,
  ONBOARDING_TOP_FADE,
  type OnboardingStep,
} from "@/constants/onboarding";
import { OnboardingArtworkWall } from "@/features/onboarding/onboarding-artwork-wall";
import {
  getNextOnboardingStep,
  getPreviousOnboardingStep,
} from "@/features/onboarding/onboarding-flow";
import { OnboardingReadyStep } from "@/features/onboarding/onboarding-ready-step";
import { OnboardingStepContent } from "@/features/onboarding/onboarding-step-content";
import { markOnboardingComplete } from "@/features/onboarding/onboarding-storage";
import palette from "@/theme/palette.json";
import { useAppColorScheme } from "@/theme/use-app-color-scheme";

export default function OnboardingScreen() {
  const { width } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const colorScheme = useAppColorScheme();
  const theme = colorScheme === "dark" ? palette.dark : palette.light;
  const [step, setStep] = useState<OnboardingStep>("welcome");
  const [animate, setAnimate] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [completionError, setCompletionError] = useState<string | null>(null);
  const [entrance] = useState(() => new Animated.Value(0));
  const size = (width * 1.25 - ONBOARDING_ARTWORK_GAP * 2) / 3;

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
  const previousStep = getPreviousOnboardingStep(step);

  const finishOnboarding = async () => {
    setIsCompleting(true);
    setCompletionError(null);

    try {
      await markOnboardingComplete();
      router.replace("/(tabs)/home");
    } catch (error) {
      console.error("Could not save onboarding completion", error);
      setCompletionError("Your setup couldn't be saved. Please try again.");
      setIsCompleting(false);
    }
  };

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
            height: top + ONBOARDING_TOP_FADE,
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
            height: ONBOARDING_BOTTOM_FADE,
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
            disabled={isCompleting}
            className="min-h-11 flex-row items-center gap-1 rounded-full bg-canvas px-4 active:opacity-70 dark:bg-canvas-dark"
            onPress={() => {
              setCompletionError(null);
              setStep(previousStep);
            }}
          >
            <Ionicons name="chevron-back" size={16} color={theme.text} />
            <Text className="font-sans text-sm font-medium text-ink dark:text-ink-dark">
              Back
            </Text>
          </Pressable>
        ) : (
          <Pressable
            accessibilityRole="button"
            disabled={isCompleting}
            className="min-h-11 justify-center rounded-full bg-canvas px-4 active:opacity-70 disabled:opacity-50 dark:bg-canvas-dark"
            onPress={() => void finishOnboarding()}
          >
            <Text className="font-sans text-sm font-medium text-ink dark:text-ink-dark">
              {isCompleting ? "Saving…" : "Skip"}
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
        {step === "ready" ? (
          <OnboardingReadyStep
            theme={theme}
            bottomInset={bottom}
            isCompleting={isCompleting}
            errorMessage={completionError}
            onFinish={() => void finishOnboarding()}
          />
        ) : (
          <View
            className="gap-7 px-6 pt-2"
            style={{ paddingBottom: Math.max(bottom, 16) }}
          >
            <OnboardingStepContent step={step} theme={theme} />
            {completionError ? (
              <Text
                accessibilityRole="alert"
                className="font-sans text-sm leading-5 text-secondary dark:text-secondary-dark"
              >
                {completionError}
              </Text>
            ) : null}

            <View className="gap-4">
              <View className="flex-row justify-center gap-2">
                {ONBOARDING_PROGRESS_STEPS.map((item) => (
                  <View
                    key={item}
                    className={`h-1.5 rounded-full ${item === step ? "w-7 bg-accent dark:bg-accent-dark" : "w-1.5 bg-border dark:bg-border-dark"}`}
                  />
                ))}
              </View>
              <Pressable
                accessibilityRole="button"
                disabled={isCompleting}
                className="min-h-[56px] flex-row items-center justify-center gap-2 rounded-full bg-accent px-5 active:scale-[0.98] active:opacity-90 disabled:opacity-60 dark:bg-accent-dark"
                onPress={() => {
                  setCompletionError(null);
                  setStep(getNextOnboardingStep(step));
                }}
              >
                {isCompleting ? (
                  <ActivityIndicator size="small" color={theme.accentContrast} />
                ) : null}
                <Text className="font-display text-lg font-bold text-accent-contrast dark:text-accent-contrast-dark">
                  {isCompleting ? "Saving setup…" : "Continue"}
                </Text>
              </Pressable>
            </View>
          </View>
        )}
      </Animated.View>
    </View>
  );
}
