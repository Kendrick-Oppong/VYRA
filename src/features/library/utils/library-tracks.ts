import { createPlayableTrack } from "@/features/player/playback-track";
import type {
  DeviceAudioTrack,
  ImportedAudioFile,
  LibraryTrack,
} from "../types";
import { resolveDeviceAudioUri } from "../services/media-library";
import { audioFileFormat } from "./track-labels";

const deviceTrackCache = new WeakMap<DeviceAudioTrack, LibraryTrack>();
const importedTrackCache = new WeakMap<ImportedAudioFile, LibraryTrack>();

export function toDeviceLibraryTrack(track: DeviceAudioTrack): LibraryTrack {
  const cached = deviceTrackCache.get(track);
  if (cached) return cached;
  const result: LibraryTrack = {
    id: `library:device:${track.id}`,
    title: track.title,
    subtitle: track.subtitle,
    source: "device",
    format: track.format,
    artworkSource: { type: "device-asset", assetId: track.id },
    resolveUri: () => resolveDeviceAudioUri(track.id),
  };
  deviceTrackCache.set(track, result);
  return result;
}

export function toImportedLibraryTrack(file: ImportedAudioFile): LibraryTrack {
  const cached = importedTrackCache.get(file);
  if (cached) return cached;
  const result: LibraryTrack = {
    ...createPlayableTrack({
      id: `library:imported:${file.id}`,
      title: file.name,
      subtitle: "Imported audio",
      uri: file.uri,
    }),
    source: "imported",
    format: audioFileFormat(file.name),
    artworkSource: { type: "uri", uri: file.uri },
  };
  importedTrackCache.set(file, result);
  return result;
}
