import Ionicons from "@expo/vector-icons/Ionicons";
import { memo } from "react";
import { Pressable, TextInput, View } from "react-native";
import palette from "@/theme/palette.json";
import { useAppColorScheme } from "@/theme/use-app-color-scheme";

type LibrarySearchFieldProps = {
  accessibilityLabel: string;
  value: string;
  placeholder?: string;
  onChangeText: (value: string) => void;
};

function LibrarySearchFieldComponent({
  accessibilityLabel,
  value,
  placeholder = "Search your library",
  onChangeText,
}: LibrarySearchFieldProps) {
  const colorScheme = useAppColorScheme();
  const theme = colorScheme === "dark" ? palette.dark : palette.light;

  return (
    <View className="min-h-12 flex-row items-center gap-3 rounded-2xl border border-border bg-surface px-4 dark:border-border-dark dark:bg-surface-dark">
      <Ionicons name="search" size={18} color={theme.secondary} />
      <TextInput
        accessibilityLabel={accessibilityLabel}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.muted}
        className="min-w-0 flex-1 py-3 font-sans text-sm text-ink dark:text-ink-dark"
        returnKeyType="search"
      />
      {value ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          onPress={() => onChangeText("")}
          hitSlop={8}
        >
          <Ionicons name="close-circle" size={18} color={theme.muted} />
        </Pressable>
      ) : null}
    </View>
  );
}

export const LibrarySearchField = memo(LibrarySearchFieldComponent);
