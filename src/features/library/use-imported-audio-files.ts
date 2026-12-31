import { useCallback, useEffect, useState } from "react";
import {
  getImportedAudioFiles,
  type ImportedAudioFile,
} from "./audio-file-library";

type ImportedAudioFilesState = {
  files: ImportedAudioFile[];
  isLoading: boolean;
  errorMessage: string | null;
  refresh: () => void;
};

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "The imported audio library could not be read.";
}

export function useImportedAudioFiles(): ImportedAudioFilesState {
  const [files, setFiles] = useState<ImportedAudioFile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    void getImportedAudioFiles()
      .then((result) => {
        if (isCurrent) setFiles(result);
      })
      .catch((error: unknown) => {
        if (isCurrent) setErrorMessage(getErrorMessage(error));
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [revision]);

  const refresh = useCallback(() => {
    setIsLoading(true);
    setErrorMessage(null);
    setRevision((value) => value + 1);
  }, []);

  return { files, isLoading, errorMessage, refresh };
}
