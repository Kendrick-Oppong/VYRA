import { useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useImportAudioFiles } from "../mutations";
import type { AudioImportProgress } from "../types";
import { getAudioImportErrorMessage } from "../utils/error-messages";

type AudioFileImportButtonProps = {
  label?: string;
  variant?: "primary" | "secondary";
};

export function AudioFileImportButton({
  label = "Import audio files",
  variant = "secondary",
}: AudioFileImportButtonProps) {
  const [progress, setProgress] = useState<AudioImportProgress | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const importMutation = useImportAudioFiles();
  const isPrimary = variant === "primary";
  const isImporting = importMutation.isPending;
  const errorMessage = importMutation.error
    ? getAudioImportErrorMessage(importMutation.error)
    : null;

  const handleImport = async () => {
    setMessage(null);
    setProgress(null);
    importMutation.reset();

    try {
      const importedFiles = await importMutation.mutateAsync(setProgress);
      if (importedFiles) {
        const count = importedFiles.length;
        setMessage(`Added ${count} audio ${count === 1 ? "file" : "files"}.`);
      }
    } catch (error) {
      console.error("Audio file import failed", error);
    } finally {
      setProgress(null);
    }
  };

  return (
    <View className="gap-2">
      <Pressable
        accessibilityRole="button"
        disabled={isImporting}
        className={`min-h-[52px] flex-row items-center justify-center gap-2 rounded-full px-5 active:opacity-80 disabled:opacity-50 ${
          isPrimary
            ? "bg-accent dark:bg-accent-dark"
            : "bg-elevated dark:bg-elevated-dark"
        }`}
        onPress={() => void handleImport()}
      >
        {isImporting ? <ActivityIndicator size="small" /> : null}
        <Text
          className={`font-display text-base font-bold ${
            isPrimary
              ? "text-accent-contrast dark:text-accent-contrast-dark"
              : "text-ink dark:text-ink-dark"
          }`}
        >
          {isImporting ? "Importing…" : label}
        </Text>
      </Pressable>
      {isImporting ? (
        <Text
          accessibilityLiveRegion="polite"
          className="font-sans text-sm leading-5 text-secondary dark:text-secondary-dark"
        >
          {progress
            ? `Copying file ${progress.current} of ${progress.total}…`
            : "Choose audio files to continue."}
        </Text>
      ) : null}
      {message ? (
        <Text
          selectable
          accessibilityLiveRegion="polite"
          className="font-sans text-sm leading-5 text-secondary dark:text-secondary-dark"
        >
          {message}
        </Text>
      ) : null}
      {errorMessage ? (
        <Text
          selectable
          accessibilityRole="alert"
          className="font-sans text-sm leading-5 text-secondary dark:text-secondary-dark"
        >
          {errorMessage}
        </Text>
      ) : null}
    </View>
  );
}
