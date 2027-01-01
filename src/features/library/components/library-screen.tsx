import { usePullToRefreshControl } from "@/components/ui/pull-to-refresh-control";
import palette from "@/theme/palette.json";
import { useAppColorScheme } from "@/theme/use-app-color-scheme";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useCallback, useDeferredValue, useMemo, useRef, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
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
import { DeviceAudioFolderRow } from "./device-audio-folder-row";
import { AlphabeticalFastScroller } from "./alphabetical-fast-scroller";

const keyExtractor = (track: LibraryTrack) => track.id;
const folderKeyExtractor = (folder: { id: string }) => folder.id;
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const TRACK_ROW_HEIGHT = 78 + StyleSheet.hairlineWidth;

function getTitleInitial(title: string) {
  const initial = title
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .charAt(0)
    .toLocaleUpperCase();
  return /^[A-Z]$/.test(initial) ? initial : null;
}

function hasTrackTitle(item: unknown): item is Pick<LibraryTrack, "title"> {
  return (
    typeof item === "object" &&
    item !== null &&
    "title" in item &&
    typeof item.title === "string"
  );
}

function findLetterIndex(tracks: readonly LibraryTrack[], letter: string) {
  const exactIndex = tracks.findIndex(
    (track) => getTitleInitial(track.title) === letter,
  );
  if (exactIndex >= 0) return exactIndex;

  const availableLetters = new Set(
    tracks
      .map((track) => getTitleInitial(track.title))
      .filter((initial): initial is string => initial !== null),
  );
  const targetPosition = ALPHABET.indexOf(letter);
  const nextLetter = ALPHABET.slice(targetPosition).split("").find((value) =>
    availableLetters.has(value),
  );
  const nearestLetter =
    nextLetter ??
    ALPHABET.slice(0, targetPosition + 1)
      .split("")
      .reverse()
      .find((value) => availableLetters.has(value));

  return nearestLetter
    ? tracks.findIndex((track) => getTitleInitial(track.title) === nearestLetter)
    : -1;
}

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
  const [folderSettingsError, setFolderSettingsError] = useState(false);
  const [activeLetter, setActiveLetter] = useState<string | null>(null);
  const [sheet, setSheet] = useState<LibrarySheetType>(null);
  const trackListRef = useRef<FlatList<LibraryTrack>>(null);
  const scrollRequestRef = useRef(0);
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
    section !== "folders" &&
    !!deviceLibrary &&
    (!permission?.granted ||
      deviceLibrary.isIndexingDeviceTracks ||
      !!deviceLibrary.deviceTracksErrorMessage);
  const importedSearchIncomplete =
    section !== "device" && section !== "folders" && !!importedFilesErrorMessage;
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

  const filteredFolders = useMemo(() => {
    const query = deferredSearch.trim().toLocaleLowerCase();
    return (deviceLibrary?.folders ?? []).filter(
      (folder) => !query || folder.name.toLocaleLowerCase().includes(query),
    );
  }, [deferredSearch, deviceLibrary?.folders]);
  const availableLetters = useMemo(
    () =>
      new Set(
        filteredTracks
          .map((track) => getTitleInitial(track.title))
          .filter((letter): letter is string => letter !== null),
      ),
    [filteredTracks],
  );
  const showAlphabeticalFastScroller =
    section !== "folders" && search.trim().length === 0 && filteredTracks.length >= 30 && availableLetters.size > 1;
  const {
    selectedTrack,
    closeTrackMenu,
    renderTrack,
    extraData,
    onViewableItemsChanged: onArtworkViewableItemsChanged,
    viewabilityConfig,
  } = useLibraryList(filteredTracks);
  const onViewableItemsChanged = useCallback(
    (info: Parameters<typeof onArtworkViewableItemsChanged>[0]) => {
      onArtworkViewableItemsChanged(info);
      const firstVisibleTrack = info.viewableItems.find(
        (token) => token.isViewable && hasTrackTitle(token.item),
      );
      if (!firstVisibleTrack || !hasTrackTitle(firstVisibleTrack.item)) return;
      const letter = getTitleInitial(firstVisibleTrack.item.title);
      setActiveLetter((current) => (letter === current ? current : letter));
    },
    [onArtworkViewableItemsChanged],
  );

  const onSelectLetter = useCallback(
    (letter: string) => {
      const index = findLetterIndex(filteredTracks, letter);
      if (index < 0) return;
      scrollRequestRef.current += 1;
      setActiveLetter(getTitleInitial(filteredTracks[index].title));
      trackListRef.current?.scrollToIndex({
        index,
        animated: false,
        viewPosition: 0,
      });
    },
    [filteredTracks],
  );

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
  const handleToggleFolder = useCallback(
    async (folderId: string) => {
      if (!deviceLibrary) return;
      try {
        await deviceLibrary.onToggleFolder(folderId);
        setFolderSettingsError(false);
      } catch {
        setFolderSettingsError(true);
      }
    },
    [deviceLibrary],
  );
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

  const folderEmpty = deviceLibrary?.isLoadingDeviceFolders ? (
    <View className="gap-2">
      {Array.from({ length: 4 }, (_, index) => (
        <View
          key={index}
          className="min-h-[78px] flex-row items-center gap-3 rounded-2xl border border-border bg-surface px-4 dark:border-border-dark dark:bg-surface-dark"
        >
          <View className="h-11 w-11 rounded-xl bg-elevated dark:bg-elevated-dark" />
          <View className="flex-1 gap-2">
            <View className="h-3 w-2/3 rounded-full bg-elevated dark:bg-elevated-dark" />
            <View className="h-2.5 w-1/3 rounded-full bg-elevated dark:bg-elevated-dark" />
          </View>
          <View className="h-9 w-16 rounded-xl bg-elevated dark:bg-elevated-dark" />
        </View>
      ))}
    </View>
  ) : (
    <View className="items-center gap-2 rounded-2xl border border-border bg-surface px-5 py-7 dark:border-border-dark dark:bg-surface-dark">
      <Ionicons name="folder-open-outline" size={24} color={theme.accent} />
      <Text className="font-display text-base font-bold text-ink dark:text-ink-dark">
        {deviceTracksErrorMessage
          ? "Couldn’t load audio folders"
          : !permission?.granted
            ? "Allow device access to browse folders"
            : search.trim()
              ? "No matching folders"
              : "No audio folders found"}
      </Text>
      <Text className="text-center font-sans text-sm text-secondary dark:text-secondary-dark">
        {deviceTracksErrorMessage
          ? "Retry the library scan from the message above."
          : !permission?.granted
            ? "Allow audio access to see folders containing music."
            : search.trim()
              ? "Try another folder name."
              : "Folders appear here when Android finds audio files inside them."}
      </Text>
    </View>
  );

  return (
    <View className="flex-1" style={{ paddingTop: insets.top }}>
      <ArtworkBackdrop />
      <View className="px-3 pt-4">{header}</View>
      {section === "folders" && deviceLibrary ? (
        <FlatList
          style={{ flex: 1 }}
          data={filteredFolders}
          keyExtractor={folderKeyExtractor}
          renderItem={({ item }) => (
            <DeviceAudioFolderRow
              folder={item}
              excluded={deviceLibrary.excludedFolderIds.includes(item.id)}
              onToggle={(folderId) => void handleToggleFolder(folderId)}
            />
          )}
          ListHeaderComponent={
            <View className="gap-2 pb-3">
              <Text className="font-sans text-sm text-secondary dark:text-secondary-dark">
                Exclude folders with voice notes or other audio you don’t want in Songs.
              </Text>
              {folderSettingsError ? (
                <Text accessibilityRole="alert" className="font-sans text-sm text-danger dark:text-danger-dark">
                  Couldn’t save this folder setting. Try again.
                </Text>
              ) : null}
            </View>
          }
          ListEmptyComponent={folderEmpty}
          contentContainerStyle={{
            paddingHorizontal: 12,
            paddingBottom: 40,
            gap: 8,
            flexGrow: 1,
          }}
          contentInsetAdjustmentBehavior="never"
          keyboardShouldPersistTaps="handled"
          refreshControl={refreshControl}
          removeClippedSubviews={false}
        />
      ) : (
        <View className="flex-1">
          <FlatList
            ref={trackListRef}
            style={{ flex: 1 }}
            data={filteredTracks}
            keyExtractor={keyExtractor}
            renderItem={renderTrack}
            getItemLayout={(_, index) => ({
              length: TRACK_ROW_HEIGHT,
              offset: TRACK_ROW_HEIGHT * index,
              index,
            })}
            extraData={extraData}
            onViewableItemsChanged={onViewableItemsChanged}
            viewabilityConfig={viewabilityConfig}
            ListEmptyComponent={empty}
            ListFooterComponent={
              deviceLibrary?.isLoadingMoreDeviceTracks ? (
                <AudioFileRowSkeletons theme={theme} count={2} />
              ) : undefined
            }
            onScrollBeginDrag={() => {
              scrollRequestRef.current += 1;
            }}
            onScrollToIndexFailed={({ index, averageItemLength }) => {
              const requestId = scrollRequestRef.current;
              trackListRef.current?.scrollToOffset({
                offset: averageItemLength * index,
                animated: false,
              });
              setTimeout(() => {
                if (requestId !== scrollRequestRef.current) return;
                trackListRef.current?.scrollToIndex({
                  index,
                  animated: false,
                  viewPosition: 0,
                });
              }, 80);
            }}
            contentContainerStyle={{
              paddingHorizontal: 12,
              paddingRight: showAlphabeticalFastScroller ? 34 : 12,
              paddingBottom: 40,
              flexGrow: 1,
            }}
            contentInsetAdjustmentBehavior="never"
            keyboardShouldPersistTaps="handled"
            refreshControl={refreshControl}
            removeClippedSubviews={false}
            initialNumToRender={12}
            maxToRenderPerBatch={16}
            updateCellsBatchingPeriod={20}
            windowSize={21}
          />
          {showAlphabeticalFastScroller ? (
            <AlphabeticalFastScroller
              availableLetters={availableLetters}
              activeLetter={activeLetter}
              onSelectLetter={onSelectLetter}
            />
          ) : null}
        </View>
      )}
      <LibrarySheet
        title="Browse library"
        visible={sheet === "sections"}
        onClose={closeSheet}
      >
        {LIBRARY_SECTIONS.filter(
          (item) => item.id !== "folders" || permission?.granted,
        ).map((item) => (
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
