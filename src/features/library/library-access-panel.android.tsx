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
const deviceTrackCache = new WeakMap<DeviceAudioTrack, LibraryTrack>();
const importedTrackCache = new WeakMap<ImportedAudioFile, LibraryTrack>();

function toDeviceLibraryTrack(track: DeviceAudioTrack): LibraryTrack {
  const cached = deviceTrackCache.get(track);
  if (cached) return cached;
  const result: LibraryTrack = {
    id: `library:device:${track.id}`,
    title: track.title,
    subtitle: track.subtitle,
    source: "device",
    resolveUri: () => resolveDeviceAudioUri(track.id),
  };
  deviceTrackCache.set(track, result);
  return result;
}

function toImportedLibraryTrack(file: ImportedAudioFile): LibraryTrack {
  const cached = importedTrackCache.get(file);
  if (cached) return cached;
  const result: LibraryTrack = {
    ...createPlayableTrack({
      id: `library:imported:${file.id}`,
      title: file.name,
      subtitle: "Imported audio",
      uri: file.uri,
    }),
    source: "imported",
  };
  importedTrackCache.set(file, result);
  return result;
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
  const requestAccess = requestPermission.mutate;
  const openAppSettings = openSettings.mutate;
  const refetchPermission = permissionQuery.refetch;
  const refetchImported = importedQuery.refetch;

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
      ],
    [deviceTracks, importedFiles],
  );

  const onRefresh = useCallback(() => {
    void queryClient.invalidateQueries({
      queryKey: libraryQueryKeys.all,
    });
  }, [queryClient]);
  const onLoadMoreDeviceTracks = useCallback(() => {
    if (hasNextPage && !isFetchingDeviceTracks) {
      void fetchNextPage({ cancelRefetch: false });
    }
  }, [fetchNextPage, hasNextPage, isFetchingDeviceTracks]);
  const permissionError =
    permissionQuery.error ??
    requestPermission.error ??
    openSettings.error ??
    null;
  const onRequestAccess = useCallback(() => requestAccess(), [requestAccess]);
  const onOpenSettings = useCallback(() => openAppSettings(), [openAppSettings]);
  const onRetryPermission = useCallback(() => void refetchPermission(), [refetchPermission]);
  const onRetryImportedFiles = useCallback(() => void refetchImported(), [refetchImported]);
  const onRetryDeviceTracks = useCallback(() => void refetchDeviceTracks(), [refetchDeviceTracks]);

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
      onRequestAccess={onRequestAccess}
      onRetryPermission={onRetryPermission}
      onOpenSettings={onOpenSettings}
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
      onRetryImportedFiles={onRetryImportedFiles}
      onRetryDeviceTracks={onRetryDeviceTracks}
      hasMoreDeviceTracks={permission?.granted === true && hasNextPage}
      isLoadingMoreDeviceTracks={isFetchingNextPage}
      onRefresh={onRefresh}
      onLoadMoreDeviceTracks={onLoadMoreDeviceTracks}
    />
  );
}
