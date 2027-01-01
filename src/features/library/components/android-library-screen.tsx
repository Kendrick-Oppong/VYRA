import Ionicons from "@expo/vector-icons/Ionicons";
import { useCallback, useDeferredValue, useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { usePullToRefreshControl } from "@/components/ui/pull-to-refresh-control";
import palette from "@/theme/palette.json";
import { useAppColorScheme } from "@/theme/use-app-color-scheme";
import type { AudioLibraryPermission, LibraryTrack } from "../types";
import { AudioFileImportButton } from "./audio-file-import-button";
import { AudioFileRow } from "./audio-file-row";
import { LibraryPermissionCard } from "./library-permission-card";
import { LibraryScreenHeader } from "./library-screen-header";
import { LibrarySheet, LibrarySheetOption } from "./library-sheet";

type LibraryFilter = "all" | "device" | "imported";
type LibrarySheetType = "sections" | "actions" | "filters" | null;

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

const SECTIONS: { id: LibraryFilter; label: string }[] = [
  { id: "all", label: "Songs" },
  { id: "device", label: "On device" },
  { id: "imported", label: "Imported" },
];

const keyExtractor = (track: LibraryTrack) => track.id;
const renderTrack = ({ item }: { item: LibraryTrack }) => <AudioFileRow track={item} />;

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
  const theme = useAppColorScheme() === "dark" ? palette.dark : palette.light;
  const insets = useSafeAreaInsets();
  const [section, setSection] = useState<LibraryFilter>("all");
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [ascending, setAscending] = useState(true);
  const [sheet, setSheet] = useState<LibrarySheetType>(null);
  const closeSheet = useCallback(() => setSheet(null), []);
  const openSections = useCallback(() => setSheet("sections"), []);
  const openActions = useCallback(() => setSheet("actions"), []);
  const openFilters = useCallback(() => setSheet("filters"), []);
  const refreshControl = usePullToRefreshControl({ refreshing: isRefreshing, onRefresh });

  const filteredTracks = useMemo(() => {
    const query = deferredSearch.trim().toLocaleLowerCase();
    return tracks
      .filter((track) => section === "all" || track.source === section)
      .filter((track) => !query || (track.title + " " + track.subtitle).toLocaleLowerCase().includes(query))
      .sort((left, right) => ascending
        ? left.title.localeCompare(right.title)
        : right.title.localeCompare(left.title));
  }, [tracks, section, deferredSearch, ascending]);

  const sectionLabel = SECTIONS.find((item) => item.id === section)?.label ?? "Songs";
  const showAccess = !permission?.granted && section !== "imported";
  const handleAccess = () => {
    if (isPermissionLoading || isRequestingPermission || isOpeningSettings) return;
    if (permissionErrorMessage && !permission) onRetryPermission();
    else if (permission && !permission.canAskAgain) onOpenSettings();
    else onRequestAccess();
  };
  const accessLabel = isPermissionLoading ? "Checking audio access…"
    : permissionErrorMessage && !permission ? "Retry audio access"
    : permission && !permission.canAskAgain ? "Open audio access settings"
    : "Allow device music access";

  const header = (
    <View>
      <LibraryScreenHeader
        title="Library"
        summary={tracks.length + (tracks.length === 1 ? " track" : " tracks") + " · " + importedFileCount + " imported"}
        section={sectionLabel}
        search={search}
        onSearchChange={setSearch}
        onBrowse={openSections}
        onActions={openActions}
        onFilters={openFilters}
        hasActiveFilters={!ascending}
      />
      {showAccess ? (
        <Pressable
          accessibilityRole="button"
          disabled={isPermissionLoading || isRequestingPermission || isOpeningSettings}
          onPress={handleAccess}
          className="mb-4 min-h-12 flex-row items-center gap-3 rounded-xl border border-border bg-surface px-3 active:opacity-70 dark:border-border-dark dark:bg-surface-dark"
        >
          <Ionicons name="phone-portrait-outline" size={20} color={theme.accent} />
          <Text className="flex-1 font-display text-sm font-semibold text-ink dark:text-ink-dark">{accessLabel}</Text>
          <Ionicons name="chevron-forward" size={17} color={theme.secondary} />
        </Pressable>
      ) : null}
      {importedFilesErrorMessage || deviceTracksErrorMessage ? (
        <View className="mb-4 gap-2 rounded-xl bg-elevated p-3 dark:bg-elevated-dark">
          <Text accessibilityRole="alert" className="font-sans text-sm text-secondary dark:text-secondary-dark">
            {importedFilesErrorMessage ?? deviceTracksErrorMessage}
          </Text>
          <LibrarySheetOption label="Retry" onPress={importedFilesErrorMessage ? onRetryImportedFiles : onRetryDeviceTracks} />
        </View>
      ) : null}
    </View>
  );

  const empty = isInitialLoading ? (
    <View className="items-center gap-3 py-10">
      <ActivityIndicator size="small" color={theme.accent} />
      <Text className="font-sans text-sm text-secondary dark:text-secondary-dark">Finding your music…</Text>
    </View>
  ) : (
    <View className="items-center gap-3 rounded-2xl border border-border bg-surface px-5 py-8 dark:border-border-dark dark:bg-surface-dark">
      <Ionicons name="musical-notes-outline" size={26} color={theme.accent} />
      <Text className="font-display text-base font-bold text-ink dark:text-ink-dark">
        {search.trim() ? "No matching tracks" : "No tracks found"}
      </Text>
      <Text className="text-center font-sans text-sm text-secondary dark:text-secondary-dark">
        {search.trim() ? "Try another search." : "Import audio or allow device access to add music."}
      </Text>
      {search.trim() ? (
        <LibrarySheetOption label="Clear search" onPress={() => setSearch("")} />
      ) : (
        <AudioFileImportButton label="Import audio" variant="primary" />
      )}
    </View>
  );

  return (
    <View className="flex-1" style={{ paddingTop: insets.top }}>
      <FlatList
        style={{ flex: 1 }}
        data={filteredTracks}
        keyExtractor={keyExtractor}
        renderItem={renderTrack}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        ListFooterComponent={isLoadingMoreDeviceTracks ? <ActivityIndicator color={theme.accent} /> : undefined}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40 }}
        contentInsetAdjustmentBehavior="never"
        keyboardShouldPersistTaps="handled"
        refreshControl={refreshControl}
        initialNumToRender={8}
        maxToRenderPerBatch={6}
        windowSize={7}
        onEndReached={() => {
          if (section !== "imported" && hasMoreDeviceTracks) onLoadMoreDeviceTracks();
        }}
        onEndReachedThreshold={0.45}
      />
      <LibrarySheet title="Browse library" visible={sheet === "sections"} onClose={closeSheet}>
        {SECTIONS.map((item) => (
          <LibrarySheetOption key={item.id} label={item.label} selected={section === item.id}
            onPress={() => { setSection(item.id); closeSheet(); }} />
        ))}
      </LibrarySheet>
      <LibrarySheet title="Library display" visible={sheet === "filters"} onClose={closeSheet}>
        <LibrarySheetOption label="Title, A–Z" selected={ascending} onPress={() => { setAscending(true); closeSheet(); }} />
        <LibrarySheetOption label="Title, Z–A" selected={!ascending} onPress={() => { setAscending(false); closeSheet(); }} />
      </LibrarySheet>
      <LibrarySheet title="Library actions" visible={sheet === "actions"} onClose={closeSheet}>
        <AudioFileImportButton label="Import audio files" variant="primary" />
        <LibraryPermissionCard permission={permission} isChecking={isPermissionLoading}
          isBusy={isRequestingPermission || isOpeningSettings} errorMessage={permissionErrorMessage}
          onRequestAccess={onRequestAccess} onRetry={onRetryPermission} onOpenSettings={onOpenSettings} />
        <LibrarySheetOption label="Refresh library" onPress={() => { closeSheet(); onRefresh(); }} />
      </LibrarySheet>
    </View>
  );
}
