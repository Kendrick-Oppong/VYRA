import Ionicons from "@expo/vector-icons/Ionicons";
import { AudioFileImportButton } from "./audio-file-import-button";
import { ImportedAudioFilesScreen } from "./imported-audio-files-screen";
import { Text, View } from "react-native";
import palette from "@/theme/palette.json";
import { useAppColorScheme } from "@/theme/use-app-color-scheme";

export type LibraryAccessPanelProps = {
  mode: "onboarding" | "library";
};

export default function LibraryAccessPanel({
  mode,
}: LibraryAccessPanelProps) {
  if (mode === "library") {
    return (
      <ImportedAudioFilesScreen
        title="Library"
        description="Choose the audio files you want to keep in your VYRA library."
      />
    );
  }

  return <OnboardingImportPanel />;
}

function OnboardingImportPanel() {
  const colorScheme = useAppColorScheme();
  const theme = colorScheme === "dark" ? palette.dark : palette.light;

  return (
    <View className="gap-5 rounded-[26px] border border-border bg-surface p-5 dark:border-border-dark dark:bg-surface-dark">
      <View className="h-12 w-12 items-center justify-center rounded-2xl bg-accent/10 dark:bg-accent-dark/10">
        <Ionicons name="folder-open-outline" size={24} color={theme.accent} />
      </View>
      <View className="gap-2">
        <Text className="font-display text-xl font-bold text-ink dark:text-ink-dark">
          Set up your music on mobile.
        </Text>
        <Text className="font-sans text-sm leading-5 text-secondary dark:text-secondary-dark">
          Choose the audio files you want in your library. VYRA saves a private
          copy on this device, so your selection stays available offline.
        </Text>
      </View>
      <AudioFileImportButton label="Choose audio files" variant="primary" />
    </View>
  );
}
