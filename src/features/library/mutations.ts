import { useMutation, useQueryClient } from "@tanstack/react-query";
import * as Linking from "expo-linking";
import {
  importAudioFiles,
} from "./services/audio-file-library";
import { requestAudioLibraryPermission } from "./services/media-library";
import { libraryQueryKeys } from "./query-keys";
import type { AudioImportProgress } from "./types";

export function useImportAudioFiles() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (onProgress?: (progress: AudioImportProgress) => void) =>
      importAudioFiles(onProgress),
    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: libraryQueryKeys.importedFiles(),
      }),
  });
}

export function useRequestAudioLibraryPermission() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: requestAudioLibraryPermission,
    onSuccess: async (permission) => {
      queryClient.setQueryData(libraryQueryKeys.permission(), permission);
      await queryClient.invalidateQueries({
        queryKey: libraryQueryKeys.deviceTracks(),
      });
    },
  });
}

export function useOpenAppSettings() {
  return useMutation({
    mutationFn: () => Linking.openSettings(),
  });
}
