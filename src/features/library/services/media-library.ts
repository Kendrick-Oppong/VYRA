import * as MediaLibrary from "expo-media-library";
import * as LegacyMediaLibrary from "expo-media-library/legacy";
import { LIBRARY_PAGE_SIZE } from "../constants";
import type { AudioLibraryPermission, DeviceAudioPage } from "../types";
import { formatDeviceTrackMetadata } from "../utils/device-track-metadata";

export function getAudioLibraryPermission(): Promise<AudioLibraryPermission> {
  return LegacyMediaLibrary.getPermissionsAsync(false, ["audio"]);
}

export function requestAudioLibraryPermission(): Promise<AudioLibraryPermission> {
  return LegacyMediaLibrary.requestPermissionsAsync(false, ["audio"]);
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
      ...formatDeviceTrackMetadata(asset.filename, asset.duration),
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
