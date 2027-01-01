import type * as LegacyMediaLibrary from "expo-media-library/legacy";
import type { PlayableTrack } from "@/features/player/playback-types";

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

export type DeviceAudioTrack = {
  id: string;
  title: string;
  subtitle: string;
  format?: string;
};

export type DeviceAudioPage = {
  tracks: DeviceAudioTrack[];
  nextOffset?: number;
};

export type AudioLibraryPermission = Awaited<
  ReturnType<typeof LegacyMediaLibrary.getPermissionsAsync>
>;

export type LibraryTrack = PlayableTrack & {
  source: "device" | "imported";
  format?: string;
};

export type LibraryAccessPanelProps = {
  mode: "onboarding" | "library";
};
