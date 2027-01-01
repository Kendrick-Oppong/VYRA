import Ionicons from "@expo/vector-icons/Ionicons";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import type { AudioLibraryPermission } from "../types";
import palette from "@/theme/palette.json";
import { useAppColorScheme } from "@/theme/use-app-color-scheme";

type LibraryPermissionCardProps = {
  permission: AudioLibraryPermission | undefined;
  isChecking: boolean;
  isBusy: boolean;
  errorMessage: string | null;
  onRequestAccess: () => void;
  onRetry: () => void;
  onOpenSettings: () => void;
};

export function LibraryPermissionCard({
  permission,
  isChecking,
  isBusy,
  errorMessage,
  onRequestAccess,
  onRetry,
  onOpenSettings,
}: LibraryPermissionCardProps) {
  const colorScheme = useAppColorScheme();
  const theme = colorScheme === "dark" ? palette.dark : palette.light;
  const isGranted = permission?.granted === true;
  const needsSettings = permission !== undefined && !permission.canAskAgain;

  if (isGranted) {
    return (
      <View className="flex-row items-center gap-3 rounded-2xl bg-elevated px-4 py-3 dark:bg-elevated-dark">
        <Ionicons name="checkmark-circle" size={20} color={theme.accent} />
        <Text className="flex-1 font-sans text-sm text-secondary dark:text-secondary-dark">
          Device music access is on
        </Text>
      </View>
    );
  }

  const actionLabel = isChecking
    ? "Checking access…"
    : needsSettings
      ? "Open Settings"
      : errorMessage && !permission
        ? "Try again"
        : "Allow audio access";

  const handleAction = () => {
    if (isChecking || isBusy) return;
    if (errorMessage && !permission) {
      onRetry();
    } else if (needsSettings) {
      onOpenSettings();
    } else {
      onRequestAccess();
    }
  };

  return (
    <View className="gap-4 rounded-[26px] border border-border bg-surface p-5 dark:border-border-dark dark:bg-surface-dark">
      <View className="flex-row items-start gap-3">
        <View className="h-11 w-11 items-center justify-center rounded-2xl bg-accent/10 dark:bg-accent-dark/10">
          <Ionicons
            name="phone-portrait-outline"
            size={21}
            color={theme.accent}
          />
        </View>
        <View className="min-w-0 flex-1 gap-1">
          <Text className="font-display text-base font-bold text-ink dark:text-ink-dark">
            Scan music on this device
          </Text>
          <Text className="font-sans text-sm leading-5 text-secondary dark:text-secondary-dark">
            Device access is optional. Imported files stay available either way.
          </Text>
        </View>
      </View>

      {errorMessage ? (
        <Text
          selectable
          accessibilityRole="alert"
          className="font-sans text-sm leading-5 text-secondary dark:text-secondary-dark"
        >
          {errorMessage}
        </Text>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ busy: isBusy, disabled: isChecking || isBusy }}
        disabled={isChecking || isBusy}
        className="min-h-[48px] flex-row items-center justify-center gap-2 rounded-full bg-accent px-5 active:opacity-80 disabled:opacity-50 dark:bg-accent-dark"
        onPress={handleAction}
      >
        {isBusy ? (
          <ActivityIndicator size="small" color={theme.accentContrast} />
        ) : null}
        <Text className="font-display text-sm font-bold text-accent-contrast dark:text-accent-contrast-dark">
          {isBusy ? "Opening…" : actionLabel}
        </Text>
      </Pressable>
    </View>
  );
}
