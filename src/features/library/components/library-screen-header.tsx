import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, Text, View } from "react-native";
import palette from "@/theme/palette.json";
import { useAppColorScheme } from "@/theme/use-app-color-scheme";
import { LibrarySearchField } from "./library-search-field";

type LibraryScreenHeaderProps = {
  title: string;
  summary: string;
  section?: string;
  search: string;
  onSearchChange: (value: string) => void;
  onBrowse?: () => void;
  onActions: () => void;
  onFilters?: () => void;
  hasActiveFilters?: boolean;
};

export function LibraryScreenHeader({
  title,
  summary,
  section,
  search,
  onSearchChange,
  onBrowse,
  onActions,
  onFilters,
  hasActiveFilters,
}: LibraryScreenHeaderProps) {
  const isDark = useAppColorScheme() === "dark";
  const theme = isDark ? palette.dark : palette.light;

  return (
    <View className="gap-3 pb-4">
      <View className="flex-row items-center gap-2">
        <Text className="min-w-0 flex-1 font-display text-[26px] font-bold text-ink dark:text-ink-dark">
          {title}
        </Text>
        {onBrowse ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Browse library sections, current section ${section}`}
            onPress={onBrowse}
            className="min-h-11 flex-row items-center gap-1.5 rounded-xl border border-border bg-surface px-3 active:opacity-70 dark:border-border-dark dark:bg-surface-dark"
          >
            <Ionicons name="musical-notes-outline" size={17} color={theme.accent} />
            <Text className="font-display text-sm font-semibold text-ink dark:text-ink-dark">{section}</Text>
            <Ionicons name="chevron-down" size={15} color={theme.secondary} />
          </Pressable>
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Library actions"
          onPress={onActions}
          className="h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface active:opacity-70 dark:border-border-dark dark:bg-surface-dark"
        >
          <Ionicons name="ellipsis-horizontal" size={21} color={theme.secondary} />
        </Pressable>
      </View>
      <Text className="font-sans text-sm text-secondary dark:text-secondary-dark">{summary}</Text>
      <View className="flex-row items-center gap-2">
        <View className="min-w-0 flex-1">
          <LibrarySearchField
            accessibilityLabel="Search music library"
            placeholder="Search library"
            value={search}
            onChangeText={onSearchChange}
          />
        </View>
        {onFilters ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Library display filters"
            accessibilityState={{ selected: !!hasActiveFilters }}
            onPress={onFilters}
            className="h-12 w-12 items-center justify-center rounded-xl border border-border bg-surface active:opacity-70 dark:border-border-dark dark:bg-surface-dark"
          >
            <Ionicons name="options-outline" size={21} color={hasActiveFilters ? theme.accent : theme.secondary} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
