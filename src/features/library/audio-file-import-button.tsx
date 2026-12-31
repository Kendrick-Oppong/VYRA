import { useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import {
  importAudioFiles,
  type AudioImportProgress,
} from "./audio-file-library";

type AudioFileImportButtonProps = {
  label?: string;
  onImportComplete?: () => void;
  variant?: "primary" | "secondary";
};

function getErrorMessage(error: unknown) {
  if (
    error instanceof Error &&
    error.message.includes("Illegal character in path")
  ) {
    return "VYRA couldn't safely store this audio file. Try selecting it again.";
  }

  return "VYRA couldn't import the selected audio. Check that the file is available and try again.";
}

export function AudioFileImportButton({
  label = "Import audio files",
  onImportComplete,
  variant = "secondary",
}: AudioFileImportButtonProps) {
  const [isImporting, setIsImporting] = useState(false);
  const [progress, setProgress] = useState<AudioImportProgress | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const isPrimary = variant === "primary";

  const handleImport = async () => {
    setIsImporting(true);
    setMessage(null);
    setErrorMessage(null);
    setProgress(null);

    try {
      const importedFiles = await importAudioFiles(setProgress);
      if (importedFiles) {
        const count = importedFiles.length;
        setMessage(`Added ${count} audio ${count === 1 ? "file" : "files"}.`);
      }
    } catch (error) {
      console.error("Audio file import failed", error);
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsImporting(false);
      setProgress(null);
      onImportComplete?.();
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
          accessibilityRole="status"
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
          accessibilityRole="status"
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
