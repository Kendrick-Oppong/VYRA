import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo } from "react";
import { AppState } from "react-native";
import { OnboardingImportPanel } from "./components/onboarding-import-panel";
import { LibraryScreen } from "./components/library-screen";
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
import type {
  DeviceAudioTrack,
  ImportedAudioFile,
  LibraryAccessPanelProps,
} from "./types";
import { getAudioLibraryErrorMessage } from "./utils/error-messages";
import { toDeviceLibraryTrack, toImportedLibraryTrack } from "./utils/library-tracks";

const EMPTY_DEVICE_TRACKS: DeviceAudioTrack[] = [];
const EMPTY_IMPORTED_FILES: ImportedAudioFile[] = [];

export default function LibraryAccessController(
  props: LibraryAccessPanelProps,
) {
  if (props.mode === "onboarding") {
    return <OnboardingImportPanel />;
  }

  return <LibraryDataPanel />;
}

function LibraryDataPanel() {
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
    if (
      permission?.granted !== true ||
      deviceTracksError ||
      !hasNextPage ||
      isFetchingDeviceTracks
    ) {
      return;
    }

    void fetchNextPage({ cancelRefetch: false });
  }, [
    deviceTracksError,
    fetchNextPage,
    hasNextPage,
    isFetchingDeviceTracks,
    permission?.granted,
  ]);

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
    () => [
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
  const permissionError =
    permissionQuery.error ??
    requestPermission.error ??
    openSettings.error ??
    null;
  const onRequestAccess = useCallback(() => requestAccess(), [requestAccess]);
  const onOpenSettings = useCallback(() => openAppSettings(), [openAppSettings]);
  const onRetryPermission = useCallback(
    () => void refetchPermission(),
    [refetchPermission],
  );
  const onRetryImportedFiles = useCallback(
    () => void refetchImported(),
    [refetchImported],
  );
  const onRetryDeviceTracks = useCallback(
    () => void refetchDeviceTracks(),
    [refetchDeviceTracks],
  );

  return (
    <LibraryScreen
      tracks={tracks}
      importedFileCount={importedFiles.length}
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
      onRetryImportedFiles={onRetryImportedFiles}
      onRefresh={onRefresh}
      deviceLibrary={{
        permission,
        isPermissionLoading: permissionQuery.isLoading,
        permissionErrorMessage:
          permissionError ? getAudioLibraryErrorMessage(permissionError) : null,
        isRequestingPermission: requestPermission.isPending,
        isOpeningSettings: openSettings.isPending,
        onRequestAccess,
        onRetryPermission,
        onOpenSettings,
        deviceTracksErrorMessage:
          permission?.granted === true && deviceTracksError
            ? getAudioLibraryErrorMessage(deviceTracksError)
            : null,
        onRetryDeviceTracks,
        isIndexingDeviceTracks:
          permission?.granted === true &&
          (isLoadingDeviceTracks || isFetchingDeviceTracks || hasNextPage),
        isLoadingMoreDeviceTracks: isFetchingNextPage,
      }}
    />
  );
}
