import { Link } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

export default function OnboardingScreen() {
  return (
    <PlaceholderScreen
      eyebrow="WELCOME TO SONORA"
      title="Music should look as good as it sounds."
      description="A calm, local-first player shaped by charcoal surfaces, warm amber accents, and dynamic artwork."
    >
      <Link href="../home" asChild>
        <Pressable
          accessibilityRole="button"
          className="min-h-12 items-center justify-center rounded-2xl bg-accent px-5 active:opacity-75"
        >
          <Text className="font-display text-base text-accent-contrast">
            Continue to Sonora
          </Text>
        </Pressable>
      </Link>
      <View className="h-px bg-border dark:bg-border-dark" />
    </PlaceholderScreen>
  );
}
