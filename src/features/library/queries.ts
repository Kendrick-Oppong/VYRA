import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import {
  getDeviceAudioFolders,
  getAudioLibraryPermission,
  getDeviceAudioPage,
} from "./services/media-library";
import { getImportedAudioFiles } from "./services/audio-file-library";
import { getExcludedDeviceAudioFolderIds } from "./services/device-audio-library-settings";
import { libraryQueryKeys } from "./query-keys";

export function useAudioLibraryPermission() {
  return useQuery({
    queryKey: libraryQueryKeys.permission(),
    queryFn: getAudioLibraryPermission,
    staleTime: 0,
  });
}

export function useImportedAudioFiles() {
  return useQuery({
    queryKey: libraryQueryKeys.importedFiles(),
    queryFn: getImportedAudioFiles,
    staleTime: 60_000,
  });
}

export function useDeviceAudioFolders(enabled: boolean) {
  return useQuery({
    queryKey: libraryQueryKeys.deviceFolders(),
    queryFn: getDeviceAudioFolders,
    enabled,
    staleTime: 60_000,
  });
}

export function useExcludedDeviceAudioFolderIds(enabled: boolean) {
  return useQuery({
    queryKey: libraryQueryKeys.excludedDeviceFolders(),
    queryFn: getExcludedDeviceAudioFolderIds,
    enabled,
    staleTime: Infinity,
  });
}

export function useDeviceAudioTracks(
  enabled: boolean,
  excludedFolderIds: readonly string[],
) {
  return useInfiniteQuery({
    queryKey: [...libraryQueryKeys.deviceTracks(), [...excludedFolderIds].sort()],
    queryFn: ({ pageParam }) =>
      getDeviceAudioPage(pageParam, excludedFolderIds),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    enabled,
    staleTime: 60_000,
  });
}
