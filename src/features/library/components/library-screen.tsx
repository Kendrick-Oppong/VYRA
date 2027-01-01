import { usePullToRefreshControl } from "@/components/ui/pull-to-refresh-control";
import palette from "@/theme/palette.json";
import { useAppColorScheme } from "@/theme/use-app-color-scheme";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useCallback, useDeferredValue, useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLibraryList } from "../hooks/use-library-list";
import { LIBRARY_SECTIONS } from "../constants";
import type { LibraryTrack } from "../types";
import type {
  LibraryFilter,
  LibraryScreenProps,
  LibrarySheetType,
} from "../types/library-screen";
import { ArtworkBackdrop } from "./artwork-backdrop";
import { AudioFileRowSkeletons } from "./audio-file-row-skeleton";
import { AudioFileImportButton } from "./audio-file-import-button";
import { LibraryPermissionCard } from "./library-permission-card";
import { LibraryScreenHeader } from "./library-screen-header";
import { LibrarySheet, LibrarySheetOption } from "./library-sheet";
import { TrackActionsSheet } from "./track-actions-sheet";

const keyExtractor = (track: LibraryTrack) => track.id;

export function LibraryScreen({
  tracks,
  importedFileCount,
  isInitialLoading,
  isRefreshing,
  importedFilesErrorMessage,
  onRetryImportedFiles,
  onRefresh,
  emptyDescription,
  deviceLibrary,
}: LibraryScreenProps) {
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
  const refreshControl = usePullToRefreshControl({
    refreshing: isRefreshing,
    onRefresh,
  });
  const permission = deviceLibrary?.permission;
  const deviceSearchIncomplete =
    section !== "imported" &&
    !!deviceLibrary &&
    (!permission?.granted ||
      deviceLibrary.isIndexingDeviceTracks ||
      !!deviceLibrary.deviceTracksErrorMessage);
  const importedSearchIncomplete =
    section !== "device" && !!importedFilesErrorMessage;
  const isSearchWaitingForLibrary =
    search.trim().length > 0 &&
    (deviceSearchIncomplete || importedSearchIncomplete);
  const searchWaitingMessage =
    deviceLibrary && section !== "imported" && !permission?.granted
      ? "Allow device access to search all songs."
      : deviceLibrary?.deviceTracksErrorMessage || importedFilesErrorMessage
        ? "Retry the library scan to search all songs."
        : "Searching all songs…";

  const filteredTracks = useMemo(() => {
    if (isSearchWaitingForLibrary) return [];
    const query = deferredSearch.trim().toLocaleLowerCase();
    return tracks
      .filter((track) => section === "all" || track.source === section)
      .filter(
        (track) =>
          !query ||
          (track.title + " " + track.subtitle)
            .toLocaleLowerCase()
            .includes(query),
      )
      .sort((left, right) =>
        ascending
          ? left.title.localeCompare(right.title)
          : right.title.localeCompare(left.title),
      );
  }, [tracks, section, deferredSearch, ascending, isSearchWaitingForLibrary]);
  const {
    selectedTrack,
    closeTrackMenu,
    renderTrack,
    extraData,
    onViewableItemsChanged,
    viewabilityConfig,
  } = useLibraryList(filteredTracks);

  const sectionLabel = LIBRARY_SECTIONS.find((item) => item.id === section)?.label;
  const isPermissionLoading = deviceLibrary?.isPermissionLoading ?? false;
  const isRequestingPermission = deviceLibrary?.isRequestingPermission ?? false;
  const isOpeningSettings = deviceLibrary?.isOpeningSettings ?? false;
  const showAccess =
    !!deviceLibrary && !permission?.granted && section !== "imported";
  const handleAccess = () => {
    if (!deviceLibrary) return;
    if (isPermissionLoading || isRequestingPermission || isOpeningSettings)
      return;
    if (deviceLibrary.permissionErrorMessage && !permission) {
      deviceLibrary.onRetryPermission();
    } else if (permission && !permission.canAskAgain) {
      deviceLibrary.onOpenSettings();
    } else {
      deviceLibrary.onRequestAccess();
    }
  };
  const accessLabel = isPermissionLoading
    ? "Checking audio access…"
    : deviceLibrary?.permissionErrorMessage && !permission
      ? "Retry audio access"
      : permission && !permission.canAskAgain
        ? "Open audio access settings"
        : "Allow device music access";

  const deviceTracksErrorMessage =
    deviceLibrary?.deviceTracksErrorMessage ?? null;
  const summary = (() => {
    if (deviceLibrary && isPermissionLoading) return "Checking library access…";
    if (deviceLibrary && !permission?.granted) {
      return "Allow device access to find all songs";
    }
    if (deviceTracksErrorMessage) return "Library scan paused";
    if (deviceLibrary?.isIndexingDeviceTracks) {
      return "Scanning your full library…";
    }
    if (deviceLibrary) {
      const deviceTrackCount = Math.max(0, tracks.length - importedFileCount);
      return `${deviceTrackCount} device songs · ${importedFileCount} added files`;
    }
    return `${tracks.length} tracks in library`;
  })();
  const header = (
    <View>
      <LibraryScreenHeader
        title="Library"
        summary={summary}
        section={deviceLibrary ? sectionLabel : undefined}
        search={search}
        onSearchChange={setSearch}
        onBrowse={deviceLibrary ? openSections : undefined}
        onActions={openActions}
        onFilters={openFilters}
        hasActiveFilters={!ascending}
      />
      {showAccess ? (
        <Pressable
          accessibilityRole="button"
          disabled={
            isPermissionLoading || isRequestingPermission || isOpeningSettings
          }
          onPress={handleAccess}
          className="mb-4 min-h-12 flex-row items-center gap-3 rounded-xl border border-border bg-surface px-3 active:opacity-70 dark:border-border-dark dark:bg-surface-dark"
        >
          <Ionicons
            name="phone-portrait-outline"
            size={20}
            color={theme.accent}
          />
          <Text className="flex-1 font-display text-sm font-semibold text-ink dark:text-ink-dark">
            {accessLabel}
          </Text>
          <Ionicons name="chevron-forward" size={17} color={theme.secondary} />
        </Pressable>
      ) : null}
      {importedFilesErrorMessage || deviceTracksErrorMessage ? (
        <View className="mb-4 gap-2 rounded-xl bg-elevated p-3 dark:bg-elevated-dark">
          <Text
            accessibilityRole="alert"
            className="font-sans text-sm text-secondary dark:text-secondary-dark"
          >
            {importedFilesErrorMessage ?? deviceTracksErrorMessage}
          </Text>
          <LibrarySheetOption
            label="Retry"
            onPress={
              importedFilesErrorMessage
                ? onRetryImportedFiles
                : deviceLibrary?.onRetryDeviceTracks ?? onRetryImportedFiles
            }
          />
        </View>
      ) : null}
    </View>
  );

  const empty = isInitialLoading || isSearchWaitingForLibrary ? (
    <View>
      <AudioFileRowSkeletons theme={theme} count={8} />
      {isSearchWaitingForLibrary ? (
        <Text className="pt-3 text-center font-sans text-sm text-secondary dark:text-secondary-dark">
          {searchWaitingMessage}
        </Text>
      ) : null}
    </View>
  ) : (
    <View className="items-center gap-3 rounded-2xl border border-border bg-surface px-5 py-8 dark:border-border-dark dark:bg-surface-dark">
      <Ionicons name="musical-notes-outline" size={26} color={theme.accent} />
      <Text className="font-display text-base font-bold text-ink dark:text-ink-dark">
        {search.trim() ? "No matching tracks" : "No tracks found"}
      </Text>
      <Text className="text-center font-sans text-sm text-secondary dark:text-secondary-dark">
        {search.trim()
          ? "Try another search."
          : emptyDescription ?? "Import audio or allow device access to add music."}
      </Text>
      {search.trim() ? (
        <LibrarySheetOption
          label="Clear search"
          onPress={() => setSearch("")}
        />
      ) : (
        <AudioFileImportButton label="Import audio" variant="primary" />
      )}
    </View>
  );

  return (
    <View className="flex-1" style={{ paddingTop: insets.top }}>
      <ArtworkBackdrop />
      <FlatList
        style={{ flex: 1 }}
        data={filteredTracks}
        keyExtractor={keyExtractor}
        renderItem={renderTrack}
        extraData={extraData}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        ListFooterComponent={
          deviceLibrary?.isLoadingMoreDeviceTracks ? (
            <AudioFileRowSkeletons theme={theme} count={2} />
          ) : undefined
        }
        contentContainerStyle={{
          paddingHorizontal: 12,
          paddingTop: 16,
          paddingBottom: 40,
        }}
        contentInsetAdjustmentBehavior="never"
        keyboardShouldPersistTaps="handled"
        refreshControl={refreshControl}
        removeClippedSubviews={false}
        initialNumToRender={10}
        maxToRenderPerBatch={12}
        updateCellsBatchingPeriod={30}
        windowSize={15}
      />
      <LibrarySheet
        title="Browse library"
        visible={sheet === "sections"}
        onClose={closeSheet}
      >
        {LIBRARY_SECTIONS.map((item) => (
          <LibrarySheetOption
            key={item.id}
            label={item.label}
            selected={section === item.id}
            onPress={() => {
              setSection(item.id);
              closeSheet();
            }}
          />
        ))}
      </LibrarySheet>
      <LibrarySheet
        title="Library display"
        visible={sheet === "filters"}
        onClose={closeSheet}
      >
        <LibrarySheetOption
          label="Title, A–Z"
          selected={ascending}
          onPress={() => {
            setAscending(true);
            closeSheet();
          }}
        />
        <LibrarySheetOption
          label="Title, Z–A"
          selected={!ascending}
          onPress={() => {
            setAscending(false);
            closeSheet();
          }}
        />
      </LibrarySheet>
      <LibrarySheet
        title="Library actions"
        visible={sheet === "actions"}
        onClose={closeSheet}
      >
        <AudioFileImportButton label="Import audio files" variant="primary" />
        {deviceLibrary ? (
          <LibraryPermissionCard
            permission={permission}
            isChecking={isPermissionLoading}
            isBusy={isRequestingPermission || isOpeningSettings}
            errorMessage={deviceLibrary.permissionErrorMessage}
            onRequestAccess={deviceLibrary.onRequestAccess}
            onRetry={deviceLibrary.onRetryPermission}
            onOpenSettings={deviceLibrary.onOpenSettings}
          />
        ) : null}
        <LibrarySheetOption
          label="Refresh library"
          onPress={() => {
            closeSheet();
            onRefresh();
          }}
        />
      </LibrarySheet>
      <TrackActionsSheet track={selectedTrack} onClose={closeTrackMenu} />
    </View>
  );
}
