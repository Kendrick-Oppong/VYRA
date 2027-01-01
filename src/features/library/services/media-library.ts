import * as MediaLibrary from "expo-media-library";
import * as LegacyMediaLibrary from "expo-media-library/legacy";
import { LIBRARY_PAGE_SIZE } from "../constants";
import type { AudioLibraryPermission, DeviceAudioPage } from "../types";

export function getAudioLibraryPermission(): Promise<AudioLibraryPermission> {
  return LegacyMediaLibrary.getPermissionsAsync(false, ["audio"]);
}

export function requestAudioLibraryPermission(): Promise<AudioLibraryPermission> {
  return LegacyMediaLibrary.requestPermissionsAsync(false, ["audio"]);
}

function formatDuration(duration: number | null) {
  if (duration === null || !Number.isFinite(duration)) return "On this device";

  const minutes = Math.floor(duration / 60);
  const seconds = Math.floor(duration % 60)
    .toString()
    .padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export async function getDeviceAudioPage(offset: number): Promise<DeviceAudioPage> {
  const assets = await new MediaLibrary.Query()
    .eq(MediaLibrary.AssetField.MEDIA_TYPE, MediaLibrary.MediaType.AUDIO)
    .orderBy(MediaLibrary.AssetField.CREATION_TIME)
    .limit(LIBRARY_PAGE_SIZE)
    .offset(offset)
    .exeForMetadata();

  return {
    tracks: assets.map((asset) => ({
      id: asset.id,
      title: asset.filename ?? "Untitled audio",
      subtitle: formatDuration(asset.duration),
    })),
    nextOffset:
      assets.length === LIBRARY_PAGE_SIZE
        ? offset + assets.length
        : undefined,
  };
}

export function resolveDeviceAudioUri(assetId: string): Promise<string> {
  return new MediaLibrary.Asset(assetId).getUri();
}
