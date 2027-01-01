import { LIBRARY_ERROR_MESSAGES } from "../constants";

export function getAudioLibraryErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message : "";

  if (message.includes("not declared in AndroidManifest")) {
    return "Audio scanning is not enabled in this installed version. Install an updated VYRA build with audio access, then try again.";
  }

  return message || LIBRARY_ERROR_MESSAGES.permission;
}

export function getAudioImportErrorMessage(error: unknown) {
  if (
    error instanceof Error &&
    error.message.includes("Illegal character in path")
  ) {
    return "VYRA couldn't safely store this audio file. Try selecting it again.";
  }

  return LIBRARY_ERROR_MESSAGES.import;
}
