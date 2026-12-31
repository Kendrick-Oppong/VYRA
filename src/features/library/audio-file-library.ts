import * as DocumentPicker from "expo-document-picker";
import { Directory, File, Paths } from "expo-file-system";

export type ImportedAudioFile = {
  id: string;
  name: string;
  uri: string;
  size: number | null;
};

export type AudioImportProgress = {
  current: number;
  total: number;
};

const audioDirectory = new Directory(Paths.document, "audio-library");
const metadataFileName = "library-metadata.json";
const metadataFile = new File(audioDirectory, metadataFileName);

type AudioMetadata = Record<string, string>;

function decodeFileName(fileName: string) {
  try {
    return decodeURIComponent(fileName);
  } catch {
    return fileName;
  }
}

function isAudioMetadata(value: unknown): value is AudioMetadata {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((name) => typeof name === "string")
  );
}

async function readAudioMetadata(): Promise<AudioMetadata> {
  if (!metadataFile.exists) return {};

  const metadata: unknown = await metadataFile.json();
  if (!isAudioMetadata(metadata)) {
    throw new Error("The saved audio library metadata is invalid.");
  }

  return metadata;
}

function getDisplayName(storedName: string) {
  const decodedName = decodeFileName(storedName);
  const match = decodedName.match(/^[a-z0-9]+-\d+-(.*)$/i);
  return match?.[1] ?? decodedName;
}

export async function importAudioFiles(
  onProgress?: (progress: AudioImportProgress) => void,
) {
  const selection = await DocumentPicker.getDocumentAsync({
    type: "audio/*",
    multiple: true,
    copyToCacheDirectory: true,
  });

  if (selection.canceled) return null;

  if (!audioDirectory.exists) {
    audioDirectory.create();
  }

  const metadata = await readAudioMetadata();
  const importId = Date.now().toString(36);
  const importedFiles: ImportedAudioFile[] = [];

  for (const [index, asset] of selection.assets.entries()) {
    const displayName = decodeFileName(asset.name);
    const extension = displayName.match(/\.([a-z0-9]{1,10})$/i)?.[1];
    const storedName = `${importId}-${index}${extension ? `.${extension.toLowerCase()}` : ""}`;
    const destination = new File(audioDirectory, storedName);

    onProgress?.({ current: index + 1, total: selection.assets.length });
    await new File(asset.uri).copy(destination);
    metadata[storedName] = displayName;
    await metadataFile.write(JSON.stringify(metadata));
    importedFiles.push({
      id: storedName,
      name: displayName,
      uri: destination.uri,
      size: asset.size ?? null,
    });
  }

  return importedFiles;
}

export async function getImportedAudioFiles(): Promise<ImportedAudioFile[]> {
  if (!audioDirectory.exists) return [];

  const metadata = await readAudioMetadata();

  return audioDirectory
    .list()
    .filter(
      (entry): entry is File =>
        entry instanceof File && entry.name !== metadataFileName,
    )
    .map((file) => ({
      id: file.name,
      name: metadata[file.name] ?? getDisplayName(file.name),
      uri: file.uri,
      size: file.size ?? null,
    }))
    .sort((left, right) => left.name.localeCompare(right.name));
}
