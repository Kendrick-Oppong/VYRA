import Ionicons from "@expo/vector-icons/Ionicons";
import { Text, View } from "react-native";
import { ONBOARDING_EQ_BANDS } from "@/constants/onboarding";
import palette from "@/theme/palette.json";

type Theme = typeof palette.dark;

export function SonicLabStep({ theme }: { theme: Theme }) {
  return (
    <View className="gap-5">
      <View className="gap-4 rounded-[26px] border border-border bg-surface p-5 dark:border-border-dark dark:bg-surface-dark">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-2">
            <Ionicons name="options-outline" size={17} color={theme.accent} />
            <Text className="font-display text-sm font-semibold text-ink dark:text-ink-dark">
              Warm balance
            </Text>
          </View>
          <Text className="font-sans text-xs text-muted dark:text-muted-dark">
            10-band EQ
          </Text>
        </View>

        <View className="h-28 flex-row items-end justify-between gap-2 px-1">
          {ONBOARDING_EQ_BANDS.map((height, index) => (
            <View
              key={index}
              className="flex-1 rounded-t-full bg-accent dark:bg-accent-dark"
              style={{ height: `${height}%`, opacity: 0.5 + height / 200 }}
            />
          ))}
        </View>

        <View className="flex-row gap-2">
          {["Equalizer", "Stereo", "Ambience"].map((effect) => (
            <View
              key={effect}
              className="rounded-full bg-elevated px-3 py-1.5 dark:bg-elevated-dark"
            >
              <Text className="font-sans text-xs text-secondary dark:text-secondary-dark">
                {effect}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <View className="gap-3">
        <Text className="font-display text-xs font-bold uppercase tracking-[0.2em] text-accent dark:text-accent-dark">
          Sonic Lab & visuals
        </Text>
        <Text className="font-display text-[24px] font-bold leading-[27px] text-ink dark:text-ink-dark">
          Shape the tone you hear.
        </Text>
        <Text className="font-sans text-base leading-6 text-secondary dark:text-secondary-dark">
          Fine-tune your sound and pair it with visuals that move with the music.
        </Text>
      </View>
    </View>
  );
}
