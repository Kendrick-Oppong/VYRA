import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import {
  getAudioLibraryPermission,
  getDeviceAudioPage,
} from "./services/media-library";
import { getImportedAudioFiles } from "./services/audio-file-library";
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

export function useDeviceAudioTracks(enabled: boolean) {
  return useInfiniteQuery({
    queryKey: libraryQueryKeys.deviceTracks(),
    queryFn: ({ pageParam }) => getDeviceAudioPage(pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextOffset,
    enabled,
    staleTime: 60_000,
  });
}
