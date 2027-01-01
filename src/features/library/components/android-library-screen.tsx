import Ionicons from "@expo/vector-icons/Ionicons";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { PullToRefreshControl } from "@/components/ui/pull-to-refresh-control";
import type { AudioLibraryPermission, LibraryTrack } from "../types";
import { AudioFileImportButton } from "./audio-file-import-button";
import { AudioFileRow } from "./audio-file-row";
import { LibraryPermissionCard } from "./library-permission-card";
import { LibrarySearchField } from "./library-search-field";
import palette from "@/theme/palette.json";
import { useAppColorScheme } from "@/theme/use-app-color-scheme";

type LibraryFilter = "all" | "device" | "imported";
type LibraryFilterOption = {
  id: LibraryFilter;
  label: string;
  count: number;
};

type AndroidLibraryScreenProps = {
  tracks: LibraryTrack[];
  importedFileCount: number;
  permission: AudioLibraryPermission | undefined;
  isPermissionLoading: boolean;
  permissionErrorMessage: string | null;
  isRequestingPermission: boolean;
  isOpeningSettings: boolean;
  onRequestAccess: () => void;
  onRetryPermission: () => void;
  onOpenSettings: () => void;
  isInitialLoading: boolean;
  isRefreshing: boolean;
  importedFilesErrorMessage: string | null;
  deviceTracksErrorMessage: string | null;
  onRetryImportedFiles: () => void;
  onRetryDeviceTracks: () => void;
  hasMoreDeviceTracks: boolean;
  isLoadingMoreDeviceTracks: boolean;
  onRefresh: () => void;
  onLoadMoreDeviceTracks: () => void;
};

export function AndroidLibraryScreen({
  tracks,
  importedFileCount,
  permission,
  isPermissionLoading,
  permissionErrorMessage,
  isRequestingPermission,
  isOpeningSettings,
  onRequestAccess,
  onRetryPermission,
  onOpenSettings,
  isInitialLoading,
  isRefreshing,
  importedFilesErrorMessage,
  deviceTracksErrorMessage,
  onRetryImportedFiles,
  onRetryDeviceTracks,
  hasMoreDeviceTracks,
  isLoadingMoreDeviceTracks,
  onRefresh,
  onLoadMoreDeviceTracks,
}: AndroidLibraryScreenProps) {
  const colorScheme = useAppColorScheme();
  const theme = colorScheme === "dark" ? palette.dark : palette.light;
  const [filter, setFilter] = useState<LibraryFilter>("all");
  const [search, setSearch] = useState("");
  const [sortAscending, setSortAscending] = useState(true);

  const filterOptions = useMemo<LibraryFilterOption[]>(
    () => [
      { id: "all", label: "All songs", count: tracks.length },
      {
        id: "device",
        label: "On device",
        count: tracks.filter((track) => track.source === "device").length,
      },
      { id: "imported", label: "Imported", count: importedFileCount },
    ],
    [importedFileCount, tracks],
  );

  const filteredTracks = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();
    return tracks
      .filter((track) => filter === "all" || track.source === filter)
      .filter(
        (track) =>
          !normalizedSearch ||
          `${track.title} ${track.subtitle}`
            .toLocaleLowerCase()
            .includes(normalizedSearch),
      )
      .sort((left, right) =>
        sortAscending
          ? left.title.localeCompare(right.title)
          : right.title.localeCompare(left.title),
      );
  }, [filter, search, sortAscending, tracks]);

  const renderTrack = useCallback(
    ({ item }: { item: LibraryTrack }) => <AudioFileRow track={item} />,
    [],
  );

  const header = useMemo(
    () => (
      <View className="gap-6 pb-3">
        <View className="flex-row items-start justify-between gap-4">
          <View className="min-w-0 flex-1 gap-2">
            <Text className="font-medium text-xs uppercase tracking-[0.18em] text-accent dark:text-accent-dark">
              YOUR COLLECTION
            </Text>
            <Text className="font-display text-4xl leading-tight text-ink dark:text-ink-dark">
              Library
            </Text>
            <Text className="font-sans text-sm leading-5 text-secondary dark:text-secondary-dark">
              {tracks.length} {tracks.length === 1 ? "song" : "songs"} ·{" "}
              {importedFileCount} imported
            </Text>
          </View>
          {permission?.granted ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Rescan device music"
              className="h-11 w-11 items-center justify-center rounded-full bg-elevated active:opacity-70 dark:bg-elevated-dark"
              onPress={onRefresh}
            >
              <Ionicons name="refresh" size={19} color={theme.accent} />
            </Pressable>
          ) : null}
        </View>

        <LibraryPermissionCard
          permission={permission}
          isChecking={isPermissionLoading}
          isBusy={isRequestingPermission || isOpeningSettings}
          errorMessage={permissionErrorMessage}
          onRequestAccess={onRequestAccess}
          onRetry={onRetryPermission}
          onOpenSettings={onOpenSettings}
        />

        <AudioFileImportButton label="Import audio files" variant="primary" />

        <View className="gap-3">
          <View className="flex-row items-center justify-between">
            <Text className="font-display text-lg font-bold text-ink dark:text-ink-dark">
              Songs
            </Text>
            <Text className="font-sans text-sm text-secondary dark:text-secondary-dark">
              {filteredTracks.length} shown
            </Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-2"
          >
            {filterOptions.map((option) => {
              const isSelected = filter === option.id;
              return (
                <Pressable
                  key={option.id}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: isSelected }}
                  className={`min-h-10 flex-row items-center gap-2 rounded-full px-4 ${
                    isSelected
                      ? "bg-accent dark:bg-accent-dark"
                      : "bg-elevated dark:bg-elevated-dark"
                  }`}
                  onPress={() => setFilter(option.id)}
                >
                  <Text
                    className={`font-display text-sm font-semibold ${
                      isSelected
                        ? "text-accent-contrast dark:text-accent-contrast-dark"
                        : "text-secondary dark:text-secondary-dark"
                    }`}
                  >
                    {option.label}
                  </Text>
                  <Text
                    className={`font-sans text-xs ${
                      isSelected
                        ? "text-accent-contrast dark:text-accent-contrast-dark"
                        : "text-secondary dark:text-secondary-dark"
                    }`}
                  >
                    {option.count}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View className="flex-row items-center gap-2">
            <View className="min-w-0 flex-1">
              <LibrarySearchField
                accessibilityLabel="Search music library"
                value={search}
                onChangeText={setSearch}
              />
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Sort ${sortAscending ? "A to Z" : "Z to A"}`}
              accessibilityState={{ selected: !sortAscending }}
              className="h-12 min-w-12 flex-row items-center justify-center gap-1 rounded-2xl bg-elevated px-3 active:opacity-70 dark:bg-elevated-dark"
              onPress={() => setSortAscending((current) => !current)}
            >
              <Ionicons name="swap-vertical" size={17} color={theme.accent} />
              <Text className="font-display text-xs font-bold text-ink dark:text-ink-dark">
                {sortAscending ? "A-Z" : "Z-A"}
              </Text>
            </Pressable>
          </View>
        </View>

        {importedFilesErrorMessage || deviceTracksErrorMessage ? (
          <View className="flex-row items-center gap-3 rounded-2xl bg-elevated p-4 dark:bg-elevated-dark">
            <Ionicons
              name="warning-outline"
              size={19}
              color={theme.secondary}
            />
            <Text
              selectable
              accessibilityRole="alert"
              className="flex-1 font-sans text-sm leading-5 text-secondary dark:text-secondary-dark"
            >
                {importedFilesErrorMessage ??
                  deviceTracksErrorMessage ??
                  "Some songs could not be loaded. Your available music is still shown."}
            </Text>
            {importedFilesErrorMessage ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Retry imported songs"
                onPress={onRetryImportedFiles}
              >
                <Text className="font-display text-sm font-bold text-accent dark:text-accent-dark">
                  Retry
                </Text>
              </Pressable>
            ) : deviceTracksErrorMessage ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Retry device scan"
                onPress={onRetryDeviceTracks}
              >
                <Text className="font-display text-sm font-bold text-accent dark:text-accent-dark">
                  Retry
                </Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </View>
    ),
    [
      deviceTracksErrorMessage,
      filteredTracks.length,
      filter,
      filterOptions,
      importedFileCount,
      importedFilesErrorMessage,
      isOpeningSettings,
      isPermissionLoading,
      isRequestingPermission,
      onOpenSettings,
      onRefresh,
      onRequestAccess,
      onRetryDeviceTracks,
      onRetryImportedFiles,
      onRetryPermission,
      permission,
      permissionErrorMessage,
      search,
      sortAscending,
      theme.accent,
      theme.secondary,
      tracks.length,
    ],
  );

  const emptyState = isInitialLoading ? (
    <View className="items-center gap-3 px-5 py-12">
      <ActivityIndicator size="small" color={theme.accent} />
      <Text className="font-sans text-sm text-secondary dark:text-secondary-dark">
        Finding your music…
      </Text>
    </View>
  ) : filteredTracks.length === 0 ? (
    <View className="items-center gap-3 rounded-2xl border border-border bg-surface px-5 py-8 dark:border-border-dark dark:bg-surface-dark">
      <View className="h-12 w-12 items-center justify-center rounded-full bg-accent/10 dark:bg-accent-dark/10">
        <Ionicons
          name="musical-notes-outline"
          size={22}
          color={theme.accent}
        />
      </View>
      <Text className="font-display text-base font-bold text-ink dark:text-ink-dark">
        {search
          ? "No matching songs"
          : filter === "device" && !permission?.granted
            ? "Device access is off"
            : "Your collection starts here"}
      </Text>
      <Text className="text-center font-sans text-sm leading-5 text-secondary dark:text-secondary-dark">
        {search
          ? "Try another title or clear your search."
          : filter === "device" && !permission?.granted
            ? "Allow audio access above to scan music stored on this device."
            : filter === "imported"
              ? "Import audio files to keep them ready to play offline."
              : "Import audio files or allow device access to add music."}
      </Text>
      {search ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => setSearch("")}
          className="min-h-10 justify-center px-3"
        >
          <Text className="font-display text-sm font-bold text-accent dark:text-accent-dark">
            Clear search
          </Text>
        </Pressable>
      ) : null}
    </View>
  ) : null;

  return (
    <View style={{ flex: 1 }}>
      <Text style={{ color: "#ffffff" }}>SCREEN RENDER PROBE</Text>
      <FlatList
        style={{ flex: 1 }}
        data={[]}
        renderItem={() => null}
        ListHeaderComponent={() => (
          <Text style={{ color: "#ffffff" }}>LIST HEADER PROBE</Text>
        )}
        ListEmptyComponent={() => (
          <Text style={{ color: "#ffffff" }}>LIST EMPTY PROBE</Text>
        )}
      />
    </View>
  );
}
