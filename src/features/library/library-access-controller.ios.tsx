import { useCallback, useMemo } from "react";
import { OnboardingImportPanel } from "./components/onboarding-import-panel";
import { LibraryScreen } from "./components/library-screen";
import { useImportedAudioFiles } from "./queries";
import type { ImportedAudioFile, LibraryAccessPanelProps } from "./types";
import { getAudioLibraryErrorMessage } from "./utils/error-messages";
import { toImportedLibraryTrack } from "./utils/library-tracks";

const EMPTY_IMPORTED_FILES: ImportedAudioFile[] = [];

export default function LibraryAccessController(
  props: LibraryAccessPanelProps,
) {
  if (props.mode === "onboarding") {
    return <OnboardingImportPanel />;
  }

  return <ImportedLibraryPanel />;
}

function ImportedLibraryPanel() {
  const query = useImportedAudioFiles();
  const files = query.data ?? EMPTY_IMPORTED_FILES;
  const tracks = useMemo(() => files.map(toImportedLibraryTrack), [files]);
  const refetch = query.refetch;
  const onRefresh = useCallback(() => void refetch(), [refetch]);

  return (
    <LibraryScreen
      tracks={tracks}
      importedFileCount={files.length}
      isInitialLoading={query.isLoading}
      isRefreshing={query.isRefetching}
      importedFilesErrorMessage={
        query.error ? getAudioLibraryErrorMessage(query.error) : null
      }
      onRetryImportedFiles={onRefresh}
      onRefresh={onRefresh}
      emptyDescription="Choose audio files to add them to your library."
    />
  );
}
