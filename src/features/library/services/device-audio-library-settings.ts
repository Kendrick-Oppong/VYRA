import { File, Paths } from "expo-file-system";

const settingsFile = new File(
  Paths.document,
  "device-audio-library-settings.json",
);

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

export async function getExcludedDeviceAudioFolderIds(): Promise<string[]> {
  if (!settingsFile.exists) return [];

  const settings: unknown = await settingsFile.json();
  if (
    typeof settings !== "object" ||
    settings === null ||
    !("excludedFolderIds" in settings) ||
    !isStringArray(settings.excludedFolderIds)
  ) {
    throw new Error("Saved library folder settings are invalid.");
  }

  return settings.excludedFolderIds;
}

export async function saveExcludedDeviceAudioFolderIds(
  excludedFolderIds: readonly string[],
) {
  await settingsFile.write(JSON.stringify({ excludedFolderIds }));
}
