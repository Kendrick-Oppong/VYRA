import Ionicons from "@expo/vector-icons/Ionicons";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { PullToRefreshControl } from "@/components/ui/pull-to-refresh-control";
import { createPlayableTrack } from "@/features/player/playback-track";
import { useAppColorScheme } from "@/theme/use-app-color-scheme";
import palette from "@/theme/palette.json";
import { AudioFileImportButton } from "./audio-file-import-button";
import { AudioFileRow } from "./audio-file-row";
import { useImportedAudioFiles } from "../queries";
import type { ImportedAudioFile, LibraryTrack } from "../types";
import { getAudioLibraryErrorMessage } from "../utils/error-messages";

type ImportedAudioFilesScreenProps = {
  title: string;
  description: string;
  accessNote?: string;
};

const EMPTY_IMPORTED_FILES: ImportedAudioFile[] = [];

export function ImportedAudioFilesScreen({
  title,
  description,
  accessNote,
}: ImportedAudioFilesScreenProps) {
  const colorScheme = useAppColorScheme();
  const theme = colorScheme === "dark" ? palette.dark : palette.light;
  const [search, setSearch] = useState("");
  const importedQuery = useImportedAudioFiles();
  const { isRefetching, refetch } = importedQuery;
  const files = importedQuery.data ?? EMPTY_IMPORTED_FILES;
  const tracks = useMemo<LibraryTrack[]>(
    () =>
      files.map((file) => ({
        ...createPlayableTrack({
          id: `library:imported:${file.id}`,
          title: file.name,
          subtitle: "Imported audio",
          uri: file.uri,
        }),
        source: "imported",
      })),
    [files],
  );
  const filteredTracks = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();
    if (!normalizedSearch) return tracks;
    return tracks.filter((track) =>
      `${track.title} ${track.subtitle}`
        .toLocaleLowerCase()
        .includes(normalizedSearch),
    );
  }, [search, tracks]);
  const renderTrack = useCallback(
    ({ item }: { item: LibraryTrack }) => <AudioFileRow track={item} />,
    [],
  );
  const onRefresh = useCallback(() => {
    void refetch();
  }, [refetch]);
  const header = (
    <View className="gap-6 pb-3">
      <View className="gap-3">
        <Text className="font-medium text-xs uppercase tracking-[0.18em] text-accent dark:text-accent-dark">
          YOUR COLLECTION
        </Text>
        <Text className="font-display text-3xl leading-tight text-ink dark:text-ink-dark">
          {title}
        </Text>
        <Text className="font-sans text-base leading-6 text-secondary dark:text-secondary-dark">
          {description}
        </Text>
      </View>

      {accessNote ? (
        <View className="flex-row items-start gap-3 rounded-2xl bg-elevated p-4 dark:bg-elevated-dark">
          <Ionicons
            name="information-circle"
            size={20}
            color={theme.secondary}
          />
          <Text className="flex-1 font-sans text-sm leading-5 text-secondary dark:text-secondary-dark">
            {accessNote}
          </Text>
        </View>
      ) : null}

      <AudioFileImportButton label="Import audio files" variant="primary" />

      <View className="gap-3">
        <View className="flex-row items-center justify-between">
          <Text className="font-display text-lg font-bold text-ink dark:text-ink-dark">
            Imported audio
          </Text>
          <Text className="font-sans text-sm text-secondary dark:text-secondary-dark">
            {files.length} {files.length === 1 ? "track" : "tracks"}
          </Text>
        </View>
        <View className="min-h-12 flex-row items-center gap-3 rounded-2xl border border-border bg-surface px-4 dark:border-border-dark dark:bg-surface-dark">
          <Ionicons name="search" size={18} color={theme.secondary} />
          <TextInput
            accessibilityLabel="Search imported audio"
            value={search}
            onChangeText={setSearch}
            placeholder="Search your library"
            placeholderTextColor={theme.muted}
            className="min-w-0 flex-1 py-3 font-sans text-sm text-ink dark:text-ink-dark"
            returnKeyType="search"
          />
          {search ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => setSearch("")}
              hitSlop={8}
            >
              <Ionicons name="close-circle" size={18} color={theme.muted} />
            </Pressable>
          ) : null}
        </View>
      </View>
      {importedQuery.isError ? (
        <View className="flex-row items-center justify-between gap-3 rounded-2xl bg-elevated p-4 dark:bg-elevated-dark">
          <Text
            selectable
            accessibilityRole="alert"
            className="flex-1 font-sans text-sm leading-5 text-secondary dark:text-secondary-dark"
          >
            Could not refresh imported audio.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => void importedQuery.refetch()}
          >
            <Text className="font-display text-sm font-bold text-accent dark:text-accent-dark">
              Retry
            </Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );

  return (
    <FlatList
      style={{ flex: 1 }}
      data={filteredTracks}
      keyExtractor={(track) => track.id}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerClassName="gap-3 px-5 pb-10 pt-6"
      refreshControl={
        <PullToRefreshControl
          refreshing={isRefetching}
          onRefresh={onRefresh}
        />
      }
      ListHeaderComponent={header}
      ListEmptyComponent={
        <View className="items-center gap-2 rounded-2xl border border-border bg-surface px-5 py-8 dark:border-border-dark dark:bg-surface-dark">
          {importedQuery.isLoading ? (
            <ActivityIndicator size="small" color={theme.accent} />
          ) : importedQuery.isError && !importedQuery.data ? (
            <Text
              selectable
              accessibilityRole="alert"
              className="font-sans text-sm leading-5 text-secondary dark:text-secondary-dark"
            >
              {getAudioLibraryErrorMessage(importedQuery.error)}
            </Text>
          ) : search ? (
            <Text className="font-sans text-sm text-secondary dark:text-secondary-dark">
              No imported audio matches “{search}”.
            </Text>
          ) : (
            <View className="items-center gap-2">
              <Ionicons name="musical-notes-outline" size={24} color={theme.accent} />
              <Text className="font-display text-base font-bold text-ink dark:text-ink-dark">
                Your collection starts here
              </Text>
              <Text className="text-center font-sans text-sm leading-5 text-secondary dark:text-secondary-dark">
                Import audio files to keep them ready to play offline.
              </Text>
            </View>
          )}
          {importedQuery.isError && !importedQuery.data ? (
            <Pressable
              accessibilityRole="button"
              disabled={importedQuery.isFetching}
              className="min-h-10 justify-center px-3 disabled:opacity-50"
              onPress={() => void importedQuery.refetch()}
            >
              <Text className="font-display text-sm font-bold text-accent dark:text-accent-dark">
                Try again
              </Text>
            </Pressable>
          ) : null}
        </View>
      }
      renderItem={renderTrack}
    />
  );
}
