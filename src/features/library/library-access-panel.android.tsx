import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo } from "react";
import { AppState } from "react-native";
import { createPlayableTrack } from "@/features/player/playback-track";
import { libraryQueryKeys } from "./query-keys";
import {
  useAudioLibraryPermission,
  useDeviceAudioTracks,
  useImportedAudioFiles,
} from "./queries";
import {
  useOpenAppSettings,
  useRequestAudioLibraryPermission,
} from "./mutations";
import { resolveDeviceAudioUri } from "./services/media-library";
import type {
  DeviceAudioTrack,
  ImportedAudioFile,
  LibraryAccessPanelProps,
  LibraryTrack,
} from "./types";
import { getAudioLibraryErrorMessage } from "./utils/error-messages";
import { AndroidLibraryScreen } from "./components/android-library-screen";
import { OnboardingImportPanel } from "./components/onboarding-import-panel";

const EMPTY_DEVICE_TRACKS: DeviceAudioTrack[] = [];
const EMPTY_IMPORTED_FILES: ImportedAudioFile[] = [];

function toDeviceLibraryTrack(track: DeviceAudioTrack): LibraryTrack {
  return {
    id: `library:device:${track.id}`,
    title: track.title,
    subtitle: track.subtitle,
    source: "device",
    resolveUri: () => resolveDeviceAudioUri(track.id),
  };
}

function toImportedLibraryTrack(file: ImportedAudioFile): LibraryTrack {
  return {
    ...createPlayableTrack({
      id: `library:imported:${file.id}`,
      title: file.name,
      subtitle: "Imported audio",
      uri: file.uri,
    }),
    source: "imported",
  };
}

export default function LibraryAccessPanel(props: LibraryAccessPanelProps) {
  if (props.mode === "onboarding") {
    return <OnboardingImportPanel />;
  }

  return <AndroidLibraryPanel />;
}

function AndroidLibraryPanel() {
  const queryClient = useQueryClient();
  const permissionQuery = useAudioLibraryPermission();
  const importedQuery = useImportedAudioFiles();
  const permission = permissionQuery.data;
  const deviceQuery = useDeviceAudioTracks(permission?.granted === true);
  const {
    data: devicePages,
    error: deviceTracksError,
    fetchNextPage,
    hasNextPage,
    isFetching: isFetchingDeviceTracks,
    isFetchingNextPage,
    isLoading: isLoadingDeviceTracks,
    refetch: refetchDeviceTracks,
  } = deviceQuery;
  const requestPermission = useRequestAudioLibraryPermission();
  const openSettings = useOpenAppSettings();

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        void queryClient.invalidateQueries({
          queryKey: libraryQueryKeys.all,
        });
      }
    });

    return () => subscription.remove();
  }, [queryClient]);

  const importedFiles = importedQuery.data ?? EMPTY_IMPORTED_FILES;
  const deviceTracks = useMemo(
    () =>
      permission?.granted === true
        ? devicePages?.pages.flatMap((page) => page.tracks) ??
          EMPTY_DEVICE_TRACKS
        : EMPTY_DEVICE_TRACKS,
    [devicePages, permission?.granted],
  );
  const tracks = useMemo(
    () =>
      [
        ...deviceTracks.map(toDeviceLibraryTrack),
        ...importedFiles.map(toImportedLibraryTrack),
      ].sort((left, right) => left.title.localeCompare(right.title)),
    [deviceTracks, importedFiles],
  );

  const onRefresh = useCallback(() => {
    void queryClient.invalidateQueries({
      queryKey: libraryQueryKeys.all,
    });
  }, [queryClient]);
  const onLoadMoreDeviceTracks = useCallback(() => {
    if (hasNextPage && !isFetchingDeviceTracks) {
      void fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingDeviceTracks]);
  const permissionError =
    permissionQuery.error ??
    requestPermission.error ??
    openSettings.error ??
    null;

  return (
    <AndroidLibraryScreen
      tracks={tracks}
      importedFileCount={importedFiles.length}
      permission={permission}
      isPermissionLoading={permissionQuery.isLoading}
      permissionErrorMessage={
        permissionError ? getAudioLibraryErrorMessage(permissionError) : null
      }
      isRequestingPermission={requestPermission.isPending}
      isOpeningSettings={openSettings.isPending}
      onRequestAccess={() => requestPermission.mutate()}
      onRetryPermission={() => void permissionQuery.refetch()}
      onOpenSettings={() => openSettings.mutate()}
      isInitialLoading={
        importedQuery.isLoading ||
        permissionQuery.isLoading ||
        (permission?.granted === true && isLoadingDeviceTracks)
      }
      isRefreshing={
        importedQuery.isRefetching ||
        permissionQuery.isRefetching ||
        deviceQuery.isRefetching
      }
      importedFilesErrorMessage={
        importedQuery.error
          ? getAudioLibraryErrorMessage(importedQuery.error)
          : null
      }
      deviceTracksErrorMessage={
        permission?.granted === true && deviceTracksError
          ? getAudioLibraryErrorMessage(deviceTracksError)
          : null
      }
      onRetryImportedFiles={() => void importedQuery.refetch()}
      onRetryDeviceTracks={() => void refetchDeviceTracks()}
      hasMoreDeviceTracks={permission?.granted === true && hasNextPage}
      isLoadingMoreDeviceTracks={isFetchingNextPage}
      onRefresh={onRefresh}
      onLoadMoreDeviceTracks={onLoadMoreDeviceTracks}
    />
  );
}
