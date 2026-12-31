import Ionicons from "@expo/vector-icons/Ionicons";
import { useAppColorScheme } from "@/theme/use-app-color-scheme";
import { FlatList, Text, View } from "react-native";
import palette from "@/theme/palette.json";
import { AudioFileImportButton } from "./audio-file-import-button";
import { AudioFileRow } from "./audio-file-row";
import { useImportedAudioFiles } from "./use-imported-audio-files";

type ImportedAudioFilesScreenProps = {
  title: string;
  description: string;
  accessNote?: string;
};

export function ImportedAudioFilesScreen({
  title,
  description,
  accessNote,
}: ImportedAudioFilesScreenProps) {
  const colorScheme = useAppColorScheme();
  const theme = colorScheme === "dark" ? palette.dark : palette.light;
  const { files, isLoading, errorMessage, refresh } = useImportedAudioFiles();

  return (
    <FlatList
      data={files}
      keyExtractor={(file) => file.id}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerClassName="gap-3 px-5 pb-10 pt-6"
      ListHeaderComponent={
        <View className="gap-6 pb-3">
          <View className="gap-3">
            <Text className="font-medium text-xs uppercase tracking-[0.18em] text-accent dark:text-accent-dark">
              YOUR COLLECTION
            </Text>
            <Text className="font-display text-3xl leading-tight text-ink dark:text-ink-dark">
              {title}
            </Text>
            <Text className="font-sans text-base leading-6 text-secondary dark:text-secondary-dark">
              {description}
            </Text>
          </View>

          {accessNote ? (
            <View className="flex-row items-start gap-3 rounded-2xl bg-elevated p-4 dark:bg-elevated-dark">
              <Ionicons
                name="information-circle"
                size={20}
                color={theme.secondary}
              />
              <Text className="flex-1 font-sans text-sm leading-5 text-secondary dark:text-secondary-dark">
                {accessNote}
              </Text>
            </View>
          ) : null}

          <AudioFileImportButton
            label="Choose audio files"
            onImportComplete={refresh}
            variant="primary"
          />

          <Text className="font-display text-lg font-bold text-ink dark:text-ink-dark">
            Imported audio
          </Text>
        </View>
      }
      ListEmptyComponent={
        <View className="items-center gap-2 rounded-2xl border border-border bg-surface px-5 py-8 dark:border-border-dark dark:bg-surface-dark">
          {isLoading ? (
            <Text className="font-sans text-sm text-secondary dark:text-secondary-dark">
              Loading imported audio…
            </Text>
          ) : errorMessage ? (
            <Text
              selectable
              accessibilityRole="alert"
              className="font-sans text-sm leading-5 text-secondary dark:text-secondary-dark"
            >
              {errorMessage}
            </Text>
          ) : (
            <Text className="font-sans text-sm text-secondary dark:text-secondary-dark">
              No audio files have been imported yet.
            </Text>
          )}
        </View>
      }
      renderItem={({ item }) => (
        <AudioFileRow title={item.name} subtitle="Imported audio" />
      )}
    />
  );
}
