export const libraryQueryKeys = {
  all: ["library"] as const,
  permission: () => [...libraryQueryKeys.all, "audio-permission"] as const,
  importedFiles: () => [...libraryQueryKeys.all, "imported-files"] as const,
  deviceFolders: () => [...libraryQueryKeys.all, "device-folders"] as const,
  excludedDeviceFolders: () =>
    [...libraryQueryKeys.all, "excluded-device-folders"] as const,
  deviceTracks: () => [...libraryQueryKeys.all, "device-tracks"] as const,
};
