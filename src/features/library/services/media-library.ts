import * as MediaLibrary from "expo-media-library";
import * as LegacyMediaLibrary from "expo-media-library/legacy";
import { LIBRARY_PAGE_SIZE } from "../constants";
import type {
  AudioLibraryPermission,
  DeviceAudioFolder,
  DeviceAudioPage,
} from "../types";
import {
  formatDeviceTrackMetadata,
  isWhatsAppVoiceNoteFilename,
} from "../utils/device-track-metadata";

export function getAudioLibraryPermission(): Promise<AudioLibraryPermission> {
  return LegacyMediaLibrary.getPermissionsAsync(false, ["audio"]);
}

export function requestAudioLibraryPermission(): Promise<AudioLibraryPermission> {
  return LegacyMediaLibrary.requestPermissionsAsync(false, ["audio"]);
}

export async function getDeviceAudioFolders(): Promise<DeviceAudioFolder[]> {
  const albums = await LegacyMediaLibrary.getAlbumsAsync();
  const folders: DeviceAudioFolder[] = [];
  const batchSize = 6;

  for (let index = 0; index < albums.length; index += batchSize) {
    const batch = albums.slice(index, index + batchSize);
    const results = await Promise.all(
      batch.map(async (album) => {
        const audioPage = await LegacyMediaLibrary.getAssetsAsync({
          album: album.id,
          first: 1,
          mediaType: "audio",
        });

        return {
          id: album.id,
          name: album.title,
          trackCount: audioPage.totalCount,
        };
      }),
    );
    folders.push(...results.filter((folder) => folder.trackCount > 0));
  }

  return folders.sort((left, right) => left.name.localeCompare(right.name));
}

export async function getDeviceAudioPage(
  after: string | undefined,
  excludedFolderIds: readonly string[],
): Promise<DeviceAudioPage> {
  const page = await LegacyMediaLibrary.getAssetsAsync({
    after,
    first: LIBRARY_PAGE_SIZE,
    mediaType: "audio",
    sortBy: "creationTime",
  });
  const excludedFolders = new Set(excludedFolderIds);

  return {
    tracks: page.assets
      .filter(
        (asset) =>
          !isWhatsAppVoiceNoteFilename(asset.filename) &&
          (!asset.albumId || !excludedFolders.has(asset.albumId)),
      )
      .map((asset) => ({
        id: asset.id,
        folderId: asset.albumId,
        ...formatDeviceTrackMetadata(asset.filename, asset.duration * 1000),
      })),
    nextCursor: page.hasNextPage ? page.endCursor : undefined,
  };
}

export function resolveDeviceAudioUri(assetId: string): Promise<string> {
  return new MediaLibrary.Asset(assetId).getUri();
}
