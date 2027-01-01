import { useCallback, useDeferredValue, useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { usePullToRefreshControl } from "@/components/ui/pull-to-refresh-control";
import { createPlayableTrack } from "@/features/player/playback-track";
import palette from "@/theme/palette.json";
import { useAppColorScheme } from "@/theme/use-app-color-scheme";
import { useImportedAudioFiles } from "../queries";
import type { ImportedAudioFile, LibraryTrack } from "../types";
import { getAudioLibraryErrorMessage } from "../utils/error-messages";
import { AudioFileImportButton } from "./audio-file-import-button";
import { AudioFileRow } from "./audio-file-row";
import { LibraryScreenHeader } from "./library-screen-header";
import { LibrarySheet, LibrarySheetOption } from "./library-sheet";

type ImportedAudioFilesScreenProps = {
  title: string;
  description: string;
  accessNote?: string;
};

const EMPTY_FILES: ImportedAudioFile[] = [];
const trackCache = new WeakMap<ImportedAudioFile, LibraryTrack>();
const keyExtractor = (track: LibraryTrack) => track.id;
const renderTrack = ({ item }: { item: LibraryTrack }) => <AudioFileRow track={item} />;

function toLibraryTrack(file: ImportedAudioFile): LibraryTrack {
  const cached = trackCache.get(file);
  if (cached) return cached;
  const track: LibraryTrack = {
    ...createPlayableTrack({
      id: "library:imported:" + file.id,
      title: file.name,
      subtitle: "Imported audio",
      uri: file.uri,
    }),
    source: "imported",
  };
  trackCache.set(file, track);
  return track;
}

export function ImportedAudioFilesScreen({
  title,
  description,
  accessNote,
}: ImportedAudioFilesScreenProps) {
  const theme = useAppColorScheme() === "dark" ? palette.dark : palette.light;
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [actionsOpen, setActionsOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [ascending, setAscending] = useState(true);
  const query = useImportedAudioFiles();
  const files = query.data ?? EMPTY_FILES;
  const tracks = useMemo(() => files.map(toLibraryTrack), [files]);
  const filteredTracks = useMemo(() => {
    const term = deferredSearch.trim().toLocaleLowerCase();
    return tracks.filter((track) => !term || track.title.toLocaleLowerCase().includes(term))
      .sort((left, right) => ascending
        ? left.title.localeCompare(right.title)
        : right.title.localeCompare(left.title));
  }, [tracks, deferredSearch, ascending]);
  const refetch = query.refetch;
  const onRefresh = useCallback(() => void refetch(), [refetch]);
  const refreshControl = usePullToRefreshControl({ refreshing: query.isRefetching, onRefresh });

  return (
    <View className="flex-1" style={{ paddingTop: insets.top }}>
      <FlatList
        style={{ flex: 1 }}
        data={filteredTracks}
        keyExtractor={keyExtractor}
        renderItem={renderTrack}
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
        refreshControl={refreshControl}
        initialNumToRender={8}
        maxToRenderPerBatch={6}
        windowSize={7}
        ListHeaderComponent={
          <View>
            <LibraryScreenHeader title={title}
              summary={files.length + (files.length === 1 ? " imported track" : " imported tracks")}
              search={search} onSearchChange={setSearch}
              onActions={() => setActionsOpen(true)} onFilters={() => setFiltersOpen(true)}
              hasActiveFilters={!ascending} />
            {accessNote ? <Text className="mb-3 font-sans text-sm text-secondary dark:text-secondary-dark">{accessNote}</Text> : null}
            {query.isError ? (
              <View className="mb-3 gap-2">
                <Text accessibilityRole="alert" className="font-sans text-sm text-secondary dark:text-secondary-dark">
                  {getAudioLibraryErrorMessage(query.error)}
                </Text>
                <LibrarySheetOption label="Retry" onPress={onRefresh} />
              </View>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          <View className="items-center gap-3 rounded-2xl border border-border bg-surface px-5 py-8 dark:border-border-dark dark:bg-surface-dark">
            {query.isLoading ? <ActivityIndicator color={theme.accent} /> : (
              <>
                <Text className="font-display text-base font-bold text-ink dark:text-ink-dark">
                  {search.trim() ? "No tracks found" : "Your collection starts here"}
                </Text>
                <Text className="text-center font-sans text-sm text-secondary dark:text-secondary-dark">
                  {search.trim() ? "Try another search." : description}
                </Text>
                {search.trim() ? <LibrarySheetOption label="Clear search" onPress={() => setSearch("")} />
                  : <AudioFileImportButton label="Import audio" variant="primary" />}
              </>
            )}
          </View>
        }
      />
      <LibrarySheet title="Library actions" visible={actionsOpen} onClose={() => setActionsOpen(false)}>
        <AudioFileImportButton variant="primary" />
        <LibrarySheetOption label="Refresh library" onPress={() => { setActionsOpen(false); onRefresh(); }} />
      </LibrarySheet>
      <LibrarySheet title="Library display" visible={filtersOpen} onClose={() => setFiltersOpen(false)}>
        <LibrarySheetOption label="Title, A–Z" selected={ascending} onPress={() => { setAscending(true); setFiltersOpen(false); }} />
        <LibrarySheetOption label="Title, Z–A" selected={!ascending} onPress={() => { setAscending(false); setFiltersOpen(false); }} />
      </LibrarySheet>
    </View>
  );
}
