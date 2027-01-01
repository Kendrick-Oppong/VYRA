import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo } from "react";
import { AppState } from "react-native";
import { OnboardingImportPanel } from "./components/onboarding-import-panel";
import { LibraryScreen } from "./components/library-screen";
import { libraryQueryKeys } from "./query-keys";
import {
  useDeviceAudioFolders,
  useExcludedDeviceAudioFolderIds,
  useAudioLibraryPermission,
  useDeviceAudioTracks,
  useImportedAudioFiles,
} from "./queries";
import {
  useOpenAppSettings,
  useRequestAudioLibraryPermission,
} from "./mutations";
import type {
  DeviceAudioFolder,
  DeviceAudioTrack,
  ImportedAudioFile,
  LibraryAccessPanelProps,
} from "./types";
import { getAudioLibraryErrorMessage } from "./utils/error-messages";
import { toDeviceLibraryTrack, toImportedLibraryTrack } from "./utils/library-tracks";
import { saveExcludedDeviceAudioFolderIds } from "./services/device-audio-library-settings";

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
  const foldersQuery = useDeviceAudioFolders(permission?.granted === true);
  const excludedFoldersQuery = useExcludedDeviceAudioFolderIds(
    permission?.granted === true,
  );
  const excludedFolderIds = excludedFoldersQuery.data ?? EMPTY_EXCLUDED_FOLDER_IDS;
  const canLoadDeviceTracks =
    permission?.granted === true &&
    !foldersQuery.isLoading &&
    !foldersQuery.error &&
    !excludedFoldersQuery.isLoading &&
    !excludedFoldersQuery.error;
  const deviceQuery = useDeviceAudioTracks(
    canLoadDeviceTracks,
    excludedFolderIds,
  );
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
  const refetchFolders = foldersQuery.refetch;
  const refetchExcludedFolders = excludedFoldersQuery.refetch;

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
    () => {
      void Promise.all([
        refetchFolders(),
        refetchExcludedFolders(),
      ]).then(() => refetchDeviceTracks());
    },
    [refetchDeviceTracks, refetchExcludedFolders, refetchFolders],
  );
  const onToggleFolder = useCallback(
    async (folderId: string) => {
      const previous = queryClient.getQueryData<string[]>(
        libraryQueryKeys.excludedDeviceFolders(),
      ) ?? [];
      const next = previous.includes(folderId)
        ? previous.filter((id) => id !== folderId)
        : [...previous, folderId];

      queryClient.setQueryData(
        libraryQueryKeys.excludedDeviceFolders(),
        next,
      );
      try {
        await saveExcludedDeviceAudioFolderIds(next);
      } catch (error) {
        queryClient.setQueryData(
          libraryQueryKeys.excludedDeviceFolders(),
          previous,
        );
        throw error;
      }
    },
    [queryClient],
  );
  const deviceLibraryError =
    deviceTracksError ?? foldersQuery.error ?? excludedFoldersQuery.error;

  return (
    <LibraryScreen
      tracks={tracks}
      importedFileCount={importedFiles.length}
      isInitialLoading={
        importedQuery.isLoading ||
        permissionQuery.isLoading ||
        (permission?.granted === true &&
          (foldersQuery.isLoading ||
            excludedFoldersQuery.isLoading ||
            isLoadingDeviceTracks))
      }
      isRefreshing={
        importedQuery.isRefetching ||
        permissionQuery.isRefetching ||
        foldersQuery.isRefetching ||
        excludedFoldersQuery.isRefetching ||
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
          permission?.granted === true && deviceLibraryError
            ? getAudioLibraryErrorMessage(deviceLibraryError)
            : null,
        onRetryDeviceTracks,
        isIndexingDeviceTracks:
          permission?.granted === true &&
          (foldersQuery.isLoading ||
            excludedFoldersQuery.isLoading ||
            isLoadingDeviceTracks ||
            isFetchingDeviceTracks ||
            hasNextPage),
        isLoadingMoreDeviceTracks: isFetchingNextPage,
        folders: foldersQuery.data ?? EMPTY_DEVICE_FOLDERS,
        isLoadingDeviceFolders:
          foldersQuery.isLoading || excludedFoldersQuery.isLoading,
        excludedFolderIds,
        onToggleFolder,
      }}
    />
  );
}

const EMPTY_EXCLUDED_FOLDER_IDS: string[] = [];
const EMPTY_DEVICE_FOLDERS: DeviceAudioFolder[] = [];
