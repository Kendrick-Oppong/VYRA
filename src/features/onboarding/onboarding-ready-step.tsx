import Ionicons from "@expo/vector-icons/Ionicons";
import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
} from "react-native";
import palette from "@/theme/palette.json";

type Theme = typeof palette.dark;

type OnboardingReadyStepProps = {
  theme: Theme;
  bottomInset: number;
  isCompleting: boolean;
  errorMessage: string | null;
  onFinish: () => void;
};

export function OnboardingReadyStep({
  theme,
  bottomInset,
  isCompleting,
  errorMessage,
  onFinish,
}: OnboardingReadyStepProps) {
  return (
    <View
      className="gap-7 px-6 pt-2"
      style={{ paddingBottom: Math.max(bottomInset, 16) }}
    >
      <View className="items-center gap-5">
        <View className="h-16 w-16 items-center justify-center rounded-3xl bg-accent dark:bg-accent-dark">
          <Ionicons name="sparkles" size={30} color={theme.accentContrast} />
        </View>
        <View className="items-center gap-2">
          <Text className="text-center font-display text-[24px] font-bold leading-[33px] text-ink dark:text-ink-dark">
            You&apos;re ready to listen.
          </Text>
          <Text className="max-w-[300px] text-center font-sans text-base leading-6 text-secondary dark:text-secondary-dark">
            Your introduction is complete. You can replay it anytime from
            Profile.
          </Text>
        </View>
      </View>

      {errorMessage ? (
        <Text
          selectable
          accessibilityRole="alert"
          className="text-center font-sans text-sm leading-5 text-secondary dark:text-secondary-dark"
        >
          {errorMessage}
        </Text>
      ) : null}

      <Pressable
        accessibilityRole="button"
        disabled={isCompleting}
        className="min-h-[56px] flex-row items-center justify-center gap-2 rounded-full bg-accent px-5 active:opacity-80 disabled:opacity-60 dark:bg-accent-dark"
        onPress={onFinish}
      >
        {isCompleting ? (
          <ActivityIndicator size="small" color={theme.accentContrast} />
        ) : null}
        <Text className="font-display text-lg font-bold text-accent-contrast dark:text-accent-contrast-dark">
          {isCompleting ? "Saving setup…" : "Enter VYRA"}
        </Text>
        {!isCompleting ? (
          <Ionicons
            name="arrow-forward"
            size={20}
            color={theme.accentContrast}
          />
        ) : null}
      </Pressable>
    </View>
  );
}
